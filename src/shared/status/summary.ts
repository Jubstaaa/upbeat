import type {
    MaintenanceWindow,
    MonitorStatus,
    OverallState,
} from './status.types'

export interface StatusSummary {
    activeMaintenance: MaintenanceWindow | undefined
    down: number
    overall: OverallState
    pending: number
    watched: number
}

export function summarize(
    monitors: MonitorStatus[],
    maintenance: MaintenanceWindow[],
    now: number
): StatusSummary {
    const activeMaintenance = maintenance.find(
        window => window.start <= now && now < window.end
    )
    const watched = monitors.filter(monitor => monitor.state !== 'paused')
    const down = watched.filter(monitor => monitor.state === 'down').length
    const pending = watched.filter(
        monitor => monitor.state === 'pending'
    ).length

    return {
        activeMaintenance,
        down,
        overall: activeMaintenance
            ? 'maintenance'
            : down === 0
              ? 'operational'
              : down === watched.length
                ? 'outage'
                : 'degraded',
        pending,
        watched: watched.length,
    }
}
