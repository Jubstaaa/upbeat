import type { DayTone, Incident, Outage } from './status.types'

const MINUTE = 60
const HOUR = 3_600
const DAY = 86_400
const AGO_UNITS = [
    ['day', DAY],
    ['hour', HOUR],
    ['minute', MINUTE],
] as const
const WARN_BELOW = 100
const DOWN_BELOW = 99

export function dayTone(value: null | number): DayTone {
    if (value === null) {
        return 'none'
    }

    if (value >= WARN_BELOW) {
        return 'up'
    }

    if (value >= DOWN_BELOW) {
        return 'warn'
    }

    return 'down'
}

const RELATIVE_TIME = new Intl.RelativeTimeFormat('en', { numeric: 'always' })

const UTC_DATE_TIME = new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    month: 'short',
    timeZone: 'UTC',
})

const UTC_DAY = new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
})

export function formatAgo(seconds: number): string {
    if (seconds < MINUTE) {
        return 'just now'
    }

    for (const [unit, size] of AGO_UNITS) {
        if (seconds >= size) {
            return RELATIVE_TIME.format(-Math.floor(seconds / size), unit)
        }
    }

    return 'just now'
}

export function formatDateTime(seconds: number): string {
    const parts = Object.fromEntries(
        UTC_DATE_TIME.formatToParts(seconds * 1_000).map(part => [
            part.type,
            part.value,
        ])
    )

    return `${parts.month} ${parts.day}, ${parts.hour}:${parts.minute} UTC`
}

export function formatDay(seconds: number): string {
    return UTC_DAY.format(seconds * 1_000)
}

export function formatDuration(seconds: number): string {
    if (seconds < MINUTE) {
        return 'less than a minute'
    }

    const days = Math.floor(seconds / DAY)
    const hours = Math.floor((seconds % DAY) / HOUR)
    const minutes = Math.floor((seconds % HOUR) / MINUTE)
    const parts: string[] = []

    if (days) {
        parts.push(`${days}d`)
    }

    if (hours) {
        parts.push(`${hours}h`)
    }

    if (minutes && !days) {
        parts.push(`${minutes}m`)
    }

    return parts.join(' ')
}

export function formatIncidentTitle({
    end,
    monitors,
    ongoing,
}: Incident): string {
    const isOngoing = end === null
    const names = isOngoing ? ongoing : monitors

    if (names.length > 1) {
        return `${names.length} services ${isOngoing ? 'are' : 'were'} down`
    }

    return `${names[0]} ${isOngoing ? 'is' : 'was'} down`
}

export function formatOutageDuration({ end, start }: Outage): string {
    return end === null ? 'ongoing' : formatDuration(end - start)
}

export function formatPercent(value: null | number): string {
    if (value === null) {
        return '—'
    }

    if (value >= 100) {
        return '100%'
    }

    const hundredths = Math.floor(Math.round(value * 1_000_000) / 10_000)

    return `${(hundredths / 100).toFixed(2)}%`
}
