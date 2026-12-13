import { LRUCache } from 'lru-cache'

import type {
    MonitorQuery,
    UptimeRobotMonitor,
} from '@/server/uptimerobot/uptimerobot.schema'
import type { StatusData, StatusResult } from '@/shared/status/status.types'

import { errorMessage } from '@/lib/error-message'
import { getConfig } from '@/server/config/config'
import { createDemoMonitors } from '@/server/demo/demo'
import {
    fetchMonitors,
    UptimeRobotKeyError,
    UptimeRobotRateLimitError,
} from '@/server/uptimerobot/uptimerobot'

import { buildQuery, toStatusData } from './status.utils'

type StatusSource = () => Promise<StatusResult>

interface StatusSourceOptions {
    clock?: () => number
    fetchMonitors: (
        query: MonitorQuery,
        signal: AbortSignal
    ) => Promise<UptimeRobotMonitor[]>
}

const CACHE_KEY = 'status'
const FRESH_MS = 60_000
const RETRY_MS = 5_000
const HUNG_MS = 15_000
const MAX_STALE_MS = 3_600_000

export function createStatusSource({
    clock = Date.now,
    fetchMonitors: load,
}: StatusSourceOptions): StatusSource {
    let lastGood: null | StatusData = null

    const cache = new LRUCache<string, StatusResult>({
        fetchMethod: async (_key, _stale, { options }) => {
            const now = Math.floor(clock() / 1_000)

            try {
                lastGood = toStatusData(
                    await load(buildQuery(now), AbortSignal.timeout(HUNG_MS)),
                    now
                )

                return { data: lastGood, kind: 'ok' }
            } catch (error) {
                if (error instanceof UptimeRobotKeyError) {
                    options.ttl = RETRY_MS

                    return { kind: 'setup' }
                }

                console.error(
                    `upbeat: could not load UptimeRobot data (${errorMessage(error)})`
                )
                options.ttl =
                    error instanceof UptimeRobotRateLimitError
                        ? Math.max(error.retryAfterMs, FRESH_MS)
                        : RETRY_MS

                if (
                    lastGood &&
                    now - lastGood.updatedAt <= MAX_STALE_MS / 1_000
                ) {
                    return { data: { ...lastGood, stale: true }, kind: 'ok' }
                }

                return { kind: 'error' }
            }
        },
        max: 1,
        perf: { now: clock },
        ttl: FRESH_MS,
        ttlResolution: 0,
    })

    return async () => (await cache.fetch(CACHE_KEY)) ?? { kind: 'error' }
}

let source: null | StatusSource = null

export function getStatus(): Promise<StatusResult> {
    const { apiKey, demo, demoTime } = getConfig()

    if (demo) {
        const now = demoTime ?? Math.floor(Date.now() / 1_000)

        return Promise.resolve({
            data: toStatusData(createDemoMonitors(now), now),
            kind: 'ok',
        })
    }

    if (!apiKey) {
        return Promise.resolve({ kind: 'setup' })
    }

    source ??= createStatusSource({
        fetchMonitors: (query, signal) => fetchMonitors(apiKey, query, signal),
    })

    return source()
}
