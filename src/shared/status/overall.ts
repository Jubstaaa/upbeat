import type { OverallState, StatusData } from './status.types'

import { formatDateTime } from './format'
import { plural } from './plural'
import { summarize } from './summary'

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
    const { activeMaintenance, down, pending, watched } = summarize(
        data.groups.flatMap(group => group.monitors),
        data.maintenance,
        data.updatedAt
    )

    if (data.overall === 'maintenance') {
        return activeMaintenance
            ? `${activeMaintenance.name} until ${formatDateTime(activeMaintenance.end)}`
            : 'Scheduled maintenance in progress'
    }

    if (watched === 0) {
        return 'No monitors are being checked yet'
    }

    if (down > 0) {
        return `${down} of ${watched} services ${plural(down, 'is', 'are')} down`
    }

    if (pending === watched) {
        return 'Waiting for the first checks'
    }

    if (pending > 0) {
        const up = watched - pending

        return `${up} ${plural(up, 'service is', 'services are')} up, ${pending} waiting for ${plural(pending, 'its', 'their')} first check`
    }

    return watched === 1
        ? 'The service is up'
        : `All ${watched} services are up`
}

export function isAlertState(state: OverallState): boolean {
    return state === 'degraded' || state === 'outage'
}
