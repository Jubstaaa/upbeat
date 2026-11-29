import type { OverallState, StatusData } from './status.types'

import { formatDateTime } from './format'
import { plural } from './plural'

export const OVERALL_TITLES: Record<OverallState, string> = {
    degraded: 'Partial outage',
    maintenance: 'Under maintenance',
    operational: 'All systems operational',
    outage: 'Major outage',
}

export const OVERALL_COLORS: Record<OverallState, string> = {
    degraded: '#e2a03f',
    maintenance: '#3e8ef7',
    operational: '#22a06b',
    outage: '#e5484d',
}

export const UNKNOWN_COLOR = '#9f9f9f'

export function getDocumentTitle(
    state: OverallState,
    siteTitle: string
): string {
    return state === 'operational'
        ? siteTitle
        : `${OVERALL_TITLES[state]} · ${siteTitle}`
}

export function getFavicon(state: null | OverallState): string {
    const color = state ? OVERALL_COLORS[state] : UNKNOWN_COLOR
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><circle cx='8' cy='8' r='6' fill='${color}'/></svg>`
    return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export function getOverallDetail(data: StatusData): string {
    if (data.overall === 'maintenance') {
        const active = data.maintenance.find(
            window =>
                window.start <= data.updatedAt && data.updatedAt < window.end
        )
        return active
            ? `${active.name} until ${formatDateTime(active.end)}`
            : 'Scheduled maintenance in progress'
    }
    const watched = data.groups
        .flatMap(group => group.monitors)
        .filter(monitor => monitor.state !== 'paused')
    if (watched.length === 0) return 'No monitors are being checked yet'
    const down = watched.filter(monitor => monitor.state === 'down').length
    if (down > 0)
        return `${down} of ${watched.length} services ${plural(down, 'is', 'are')} down`
    const pending = watched.filter(
        monitor => monitor.state === 'pending'
    ).length
    if (pending === watched.length) return 'Waiting for the first checks'
    if (pending > 0) {
        const up = watched.length - pending
        return `${up} ${plural(up, 'service is', 'services are')} up, ${pending} waiting for ${plural(pending, 'its', 'their')} first check`
    }
    return watched.length === 1
        ? 'The service is up'
        : `All ${watched.length} services are up`
}

export function isAlertState(state: OverallState): boolean {
    return state === 'degraded' || state === 'outage'
}
