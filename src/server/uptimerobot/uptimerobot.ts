import type { z } from 'zod'

import type { MonitorQuery, UptimeRobotMonitor } from './uptimerobot.schema'

import { pageSchema } from './uptimerobot.schema'

type UptimeRobotPage = z.output<typeof pageSchema>

const ENDPOINT = 'https://api.uptimerobot.com/v2/getMonitors'
const PAGE_SIZE = 50
const TIMEOUT_MS = 10_000
const DOWN_LOGS = '1'
const RESPONSE_TIME_AVERAGE_MINUTES = 15
const TOO_MANY_REQUESTS = 429

export class UptimeRobotKeyError extends Error {
    constructor() {
        super('UptimeRobot rejected the API key')
        this.name = 'UptimeRobotKeyError'
    }
}

export class UptimeRobotRateLimitError extends Error {
    readonly retryAfterMs: number

    constructor(retryAfterMs: number) {
        super(
            `UptimeRobot rate limit reached, retry in ${Math.ceil(retryAfterMs / 1_000)} s`
        )
        this.name = 'UptimeRobotRateLimitError'
        this.retryAfterMs = retryAfterMs
    }
}

export async function fetchMonitors(
    apiKey: string,
    query: MonitorQuery,
    signal?: AbortSignal
): Promise<UptimeRobotMonitor[]> {
    const monitors: UptimeRobotMonitor[] = []

    for (let offset = 0; ; offset += PAGE_SIZE) {
        const page = await fetchPage(apiKey, query, offset, signal)

        monitors.push(...(page.monitors ?? []))

        if (offset + PAGE_SIZE >= (page.pagination?.total ?? 0)) {
            return monitors
        }
    }
}

function buildBody(
    apiKey: string,
    query: MonitorQuery,
    offset: number
): URLSearchParams {
    return new URLSearchParams({
        api_key: apiKey,
        custom_uptime_ranges: query.ranges,
        format: 'json',
        limit: String(PAGE_SIZE),
        log_types: DOWN_LOGS,
        logs: '1',
        logs_end_date: String(query.now),
        logs_start_date: String(query.logsStart),
        mwindows: '1',
        offset: String(offset),
        response_times: '1',
        response_times_average: String(RESPONSE_TIME_AVERAGE_MINUTES),
        response_times_end_date: String(query.now),
        response_times_start_date: String(query.responseTimesStart),
    })
}

async function fetchPage(
    apiKey: string,
    query: MonitorQuery,
    offset: number,
    signal?: AbortSignal
): Promise<UptimeRobotPage> {
    const response = await fetch(ENDPOINT, {
        body: buildBody(apiKey, query, offset),
        cache: 'no-store',
        method: 'POST',
        signal: signal
            ? AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)])
            : AbortSignal.timeout(TIMEOUT_MS),
    })

    if (response.status === TOO_MANY_REQUESTS) {
        throw new UptimeRobotRateLimitError(
            parseRetryAfter(response.headers.get('Retry-After'))
        )
    }

    if (!response.ok) {
        throw new Error(`UptimeRobot responded with HTTP ${response.status}`)
    }

    const parsed = pageSchema.safeParse(await response.json())

    if (!parsed.success) {
        throw new Error('UptimeRobot returned an unexpected response', {
            cause: parsed.error,
        })
    }

    const page = parsed.data

    if (page.stat === 'ok' && page.monitors) {
        return page
    }

    if (page.error?.parameter_name === 'api_key') {
        throw new UptimeRobotKeyError()
    }

    throw new Error(
        `UptimeRobot returned an error (${page.error?.type ?? 'unknown'})`
    )
}

function parseRetryAfter(header: null | string): number {
    if (!header?.trim()) {
        return 0
    }

    const seconds = Number(header)

    if (Number.isFinite(seconds)) {
        return Math.max(0, seconds * 1_000)
    }

    const date = Date.parse(header)

    return Number.isNaN(date) ? 0 : Math.max(0, date - Date.now())
}
