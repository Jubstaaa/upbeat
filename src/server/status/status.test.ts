import { afterEach, describe, expect, it, vi } from 'vitest'

import type { UptimeRobotMonitor } from '@/server/uptimerobot/uptimerobot.schema'

import {
    UptimeRobotKeyError,
    UptimeRobotRateLimitError,
} from '@/server/uptimerobot/uptimerobot'

import { createStatusSource } from './status'

const START = 1_791_972_000_000

function monitor(): UptimeRobotMonitor {
    return {
        create_datetime: 0,
        custom_uptime_ranges: Array(91).fill('100.000').join('-'),
        friendly_name: 'Website',
        id: 1,
        status: 2,
    }
}

function setup(load: (signal: AbortSignal) => Promise<UptimeRobotMonitor[]>) {
    let now = START
    const fetchMonitors = vi.fn((_query: unknown, signal: AbortSignal) =>
        load(signal)
    )
    const source = createStatusSource({ clock: () => now, fetchMonitors })

    return {
        advance: (ms: number) => {
            now += ms
        },
        fetchMonitors,
        source,
    }
}

describe('createStatusSource', () => {
    afterEach(() => {
        vi.useRealTimers()
        vi.restoreAllMocks()
    })

    it('serves one fetch for a minute', async () => {
        const { advance, fetchMonitors, source } = setup(async () => [
            monitor(),
        ])
        const first = await source()

        advance(59_000)
        await source()
        expect(fetchMonitors).toHaveBeenCalledTimes(1)
        expect(first).toMatchObject({
            data: { stale: false, updatedAt: START / 1000 },
            kind: 'ok',
        })
        advance(2_000)
        await source()
        expect(fetchMonitors).toHaveBeenCalledTimes(2)
    })

    it('shares one request between concurrent callers', async () => {
        const { fetchMonitors, source } = setup(async () => [monitor()])
        const [a, b] = await Promise.all([source(), source()])

        expect(fetchMonitors).toHaveBeenCalledTimes(1)
        expect(a).toBe(b)
    })

    it('keeps serving the last data, marked stale, when a refresh fails', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const responses = [
            async () => [monitor()],
            async () => {
                throw new Error('timeout')
            },
        ]
        const { advance, source } = setup(() =>
            (responses.shift() ?? responses[0]!)()
        )

        await source()
        advance(61_000)
        expect(await source()).toMatchObject({
            data: { stale: true },
            kind: 'ok',
        })
        expect(console.error).toHaveBeenCalledWith(
            expect.stringContaining('timeout')
        )
    })

    it('reports an error when nothing has loaded yet, and retries after five seconds', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const { advance, fetchMonitors, source } = setup(async () => {
            throw new Error('down')
        })

        expect(await source()).toEqual({ kind: 'error' })
        advance(2_000)
        await source()
        expect(fetchMonitors).toHaveBeenCalledTimes(1)
        advance(4_000)
        await source()
        expect(fetchMonitors).toHaveBeenCalledTimes(2)
    })

    it('gives up on a hung request after fifteen seconds and then retries', async () => {
        vi.useFakeTimers()
        vi.spyOn(console, 'error').mockImplementation(() => {})
        vi.spyOn(AbortSignal, 'timeout').mockImplementation(ms => {
            const controller = new AbortController()

            setTimeout(() => {
                controller.abort()
            }, ms)

            return controller.signal
        })
        const responses = [
            (signal: AbortSignal) =>
                new Promise<UptimeRobotMonitor[]>((_resolve, reject) => {
                    signal.addEventListener('abort', () => {
                        reject(new Error('aborted'))
                    })
                }),
            async () => [monitor()],
        ]
        const { advance, fetchMonitors, source } = setup(signal =>
            (responses.shift() ?? responses[0]!)(signal)
        )
        const hung = source()

        await vi.advanceTimersByTimeAsync(15_001)
        expect(await hung).toEqual({ kind: 'error' })
        advance(6_000)
        expect(await source()).toMatchObject({ kind: 'ok' })
        expect(fetchMonitors).toHaveBeenCalledTimes(2)
    })

    it('asks for setup when the key is rejected', async () => {
        const { source } = setup(async () => {
            throw new UptimeRobotKeyError()
        })

        expect(await source()).toEqual({ kind: 'setup' })
    })

    it('stops serving stale data after an hour and retries every five seconds meanwhile', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        let healthy = true
        const { advance, fetchMonitors, source } = setup(async () => {
            if (healthy) {
                return [monitor()]
            }

            throw new Error('down')
        })

        await source()
        healthy = false
        advance(61_000)
        expect(await source()).toMatchObject({ data: { stale: true } })
        advance(2_000)
        await source()
        expect(fetchMonitors).toHaveBeenCalledTimes(2)
        advance(4_000)
        expect(await source()).toMatchObject({ data: { stale: true } })
        expect(fetchMonitors).toHaveBeenCalledTimes(3)
        advance(3_600_000)
        expect(await source()).toEqual({ kind: 'error' })
    })

    it('keeps the last data and waits for Retry-After when rate limited', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        let limited = false
        const { advance, fetchMonitors, source } = setup(async () => {
            if (limited) {
                throw new UptimeRobotRateLimitError(300_000)
            }

            return [monitor()]
        })

        await source()
        limited = true
        advance(61_000)
        expect(await source()).toMatchObject({
            data: { stale: true },
            kind: 'ok',
        })
        advance(299_000)
        expect(await source()).toMatchObject({ data: { stale: true } })
        expect(fetchMonitors).toHaveBeenCalledTimes(2)
        limited = false
        advance(2_000)
        expect(await source()).toMatchObject({ data: { stale: false } })
        expect(fetchMonitors).toHaveBeenCalledTimes(3)
    })

    it('waits at least the normal minute after a rate limit with a short Retry-After', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const { advance, fetchMonitors, source } = setup(async () => {
            throw new UptimeRobotRateLimitError(1_000)
        })

        expect(await source()).toEqual({ kind: 'error' })
        advance(59_000)
        await source()
        expect(fetchMonitors).toHaveBeenCalledTimes(1)
        advance(2_000)
        await source()
        expect(fetchMonitors).toHaveBeenCalledTimes(2)
    })
})
