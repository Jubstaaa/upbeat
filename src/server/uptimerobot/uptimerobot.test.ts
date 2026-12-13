import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { MonitorQuery, UptimeRobotMonitor } from './uptimerobot.schema'

import {
    fetchMonitors,
    UptimeRobotKeyError,
    UptimeRobotRateLimitError,
} from './uptimerobot'

function asQuery(body: BodyInit | null | undefined): string {
    if (typeof body === 'string') {
        return body
    }

    if (body instanceof URLSearchParams) {
        return body.toString()
    }

    return ''
}

const KEY = 'ur123-secret'
const QUERY: MonitorQuery = {
    logsStart: 100,
    now: 200,
    ranges: '100_150-150_200',
    responseTimesStart: 50,
}

function monitor(id: number): UptimeRobotMonitor {
    return {
        create_datetime: 0,
        custom_uptime_ranges: '100.000',
        friendly_name: `Monitor ${id}`,
        id,
        status: 2,
    }
}

function respond(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), {
        headers: { 'Content-Type': 'application/json' },
        status,
    })
}

describe('fetchMonitors', () => {
    const fetchMock = vi.fn<typeof fetch>()

    beforeEach(() => {
        fetchMock.mockReset()
        vi.stubGlobal('fetch', fetchMock)
    })

    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it('asks for everything the page needs in one request', async () => {
        fetchMock.mockResolvedValueOnce(
            respond({
                monitors: [monitor(1)],
                pagination: { limit: 50, offset: 0, total: 1 },
                stat: 'ok',
            })
        )
        await expect(fetchMonitors(KEY, QUERY)).resolves.toEqual([monitor(1)])
        const [url, init] = fetchMock.mock.calls[0]!

        expect(url).toBe('https://api.uptimerobot.com/v2/getMonitors')
        const body = new URLSearchParams(asQuery(init?.body))

        expect(Object.fromEntries(body)).toMatchObject({
            api_key: KEY,
            custom_uptime_ranges: '100_150-150_200',
            limit: '50',
            log_types: '1',
            logs: '1',
            logs_end_date: '200',
            logs_start_date: '100',
            mwindows: '1',
            offset: '0',
            response_times: '1',
            response_times_average: '15',
            response_times_end_date: '200',
            response_times_start_date: '50',
        })
    })

    it('follows pagination', async () => {
        fetchMock
            .mockResolvedValueOnce(
                respond({
                    monitors: [monitor(1)],
                    pagination: { limit: 50, offset: 0, total: 60 },
                    stat: 'ok',
                })
            )
            .mockResolvedValueOnce(
                respond({
                    monitors: [monitor(2)],
                    pagination: { limit: 50, offset: 50, total: 60 },
                    stat: 'ok',
                })
            )
        await expect(fetchMonitors(KEY, QUERY)).resolves.toEqual([
            monitor(1),
            monitor(2),
        ])
        expect(
            new URLSearchParams(
                asQuery(fetchMock.mock.calls[1]?.[1]?.body)
            ).get('offset')
        ).toBe('50')
    })

    it('returns an empty list for an empty account', async () => {
        fetchMock.mockResolvedValueOnce(
            respond({
                monitors: [],
                pagination: { limit: 50, offset: 0, total: 0 },
                stat: 'ok',
            })
        )
        await expect(fetchMonitors(KEY, QUERY)).resolves.toEqual([])
    })

    it('recognises a rejected key', async () => {
        fetchMock.mockResolvedValueOnce(
            respond({
                error: {
                    message: 'api_key not found.',
                    parameter_name: 'api_key',
                    type: 'invalid_parameter',
                },
                stat: 'fail',
            })
        )
        await expect(fetchMonitors(KEY, QUERY)).rejects.toBeInstanceOf(
            UptimeRobotKeyError
        )
    })

    it('fails on other errors without leaking the key', async () => {
        fetchMock.mockResolvedValueOnce(
            respond({ error: { type: 'internal' }, stat: 'fail' })
        )
        const error = await fetchMonitors(KEY, QUERY).catch(
            (reason: unknown) => reason
        )

        expect(error).toBeInstanceOf(Error)
        expect(error).not.toBeInstanceOf(UptimeRobotKeyError)
        expect(String(error)).not.toContain(KEY)
    })

    it('fails on an HTTP error', async () => {
        fetchMock.mockResolvedValueOnce(new Response('down', { status: 502 }))
        await expect(fetchMonitors(KEY, QUERY)).rejects.toThrow('HTTP 502')
    })

    it.each([
        ['seconds', '120', 120_000],
        ['an HTTP date', new Date(Date.now() + 90_000).toUTCString(), 90_000],
        ['nothing', null, 0],
        ['an unreadable value', 'soon', 0],
    ])(
        'reports a rate limit with Retry-After as %s',
        async (_label, retryAfter, expected) => {
            fetchMock.mockResolvedValueOnce(
                new Response('busy', {
                    headers: retryAfter ? { 'Retry-After': retryAfter } : {},
                    status: 429,
                })
            )
            const error = await fetchMonitors(KEY, QUERY).catch(
                (reason: unknown) => reason
            )

            expect(error).toBeInstanceOf(UptimeRobotRateLimitError)
            const { retryAfterMs } = error as UptimeRobotRateLimitError

            expect(retryAfterMs).toBeLessThanOrEqual(expected)
            expect(retryAfterMs).toBeGreaterThan(expected - 2_000)
        }
    )

    it('rejects a response that does not match the API shape', async () => {
        fetchMock.mockResolvedValueOnce(
            respond({
                monitors: [{ friendly_name: 'No uptime ranges', id: 1 }],
                pagination: { limit: 50, offset: 0, total: 1 },
                stat: 'ok',
            })
        )
        await expect(fetchMonitors(KEY, QUERY)).rejects.toThrow(
            'UptimeRobot returned an unexpected response'
        )
    })

    it('stops paging when the caller aborts', async () => {
        fetchMock.mockImplementation((_url, init) => {
            const signal = init!.signal!

            if (fetchMock.mock.calls.length === 1) {
                return Promise.resolve(
                    respond({
                        monitors: [monitor(1)],
                        pagination: { limit: 50, offset: 0, total: 150 },
                        stat: 'ok',
                    })
                )
            }

            return new Promise<Response>((_resolve, reject) => {
                signal.addEventListener('abort', () => {
                    reject(new Error('aborted'))
                })
            })
        })
        const controller = new AbortController()
        const result = fetchMonitors(KEY, QUERY, controller.signal)
        const settled = expect(result).rejects.toBeDefined()

        await vi.waitFor(() => {
            expect(fetchMock).toHaveBeenCalledTimes(2)
        })
        controller.abort()
        await settled
        expect(fetchMock).toHaveBeenCalledTimes(2)
    })
})
