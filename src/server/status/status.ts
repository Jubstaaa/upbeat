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
} from '@/server/uptimerobot/uptimerobot'

import { buildQuery, toStatusData } from './status.utils'

type StatusSource = () => Promise<StatusResult>

interface StatusSourceOptions {
    clock?: () => number
    fetchMonitors: (query: MonitorQuery) => Promise<UptimeRobotMonitor[]>
}

const CACHE_KEY = 'status'
const FRESH_MS = 60_000
const RETRY_MS = 5_000
const HUNG_MS = 15_000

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
                    await withTimeout(load(buildQuery(now)), HUNG_MS),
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
                if (lastGood)
                    return { data: { ...lastGood, stale: true }, kind: 'ok' }
                options.ttl = RETRY_MS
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

function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
    const timer = Promise.withResolvers<never>()
    const id = setTimeout(() => {
        timer.reject(new Error(`no answer after ${ms} ms`))
    }, ms)
    return Promise.race([work, timer.promise]).finally(() => {
        clearTimeout(id)
    })
}

let source: null | StatusSource = null

export function getStatus(): Promise<StatusResult> {
    const { apiKey, demo } = getConfig()
    if (demo) {
        const now = Math.floor(Date.now() / 1_000)
        return Promise.resolve({
            data: toStatusData(createDemoMonitors(now), now),
            kind: 'ok',
        })
    }
    if (!apiKey) return Promise.resolve({ kind: 'setup' })
    source ??= createStatusSource({
        fetchMonitors: query => fetchMonitors(apiKey, query),
    })
    return source()
}
