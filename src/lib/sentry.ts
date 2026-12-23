import type { Integration, Options } from '@sentry/core'

import {
    sentryBrowserOptions as sharedBrowserOptions,
    sentryOptions as sharedOptions,
} from '@jubstaa/sentry-config'

const SESSION_INTEGRATIONS = new Set([
    'BrowserSession',
    'Http.Server',
    'ProcessSession',
])

function withoutSessions(integrations: Integration[]): Integration[] {
    return integrations.filter(({ name }) => !SESSION_INTEGRATIONS.has(name))
}

export const sentryOptions = {
    ...sharedOptions,
    integrations: withoutSessions,
    tracesSampleRate: 0.2,
} satisfies Options

export const sentryBrowserOptions = {
    ...sharedBrowserOptions,
    integrations: withoutSessions,
} satisfies Options

let warnedLegacyDsn = false

export function sentryDsn(
    env: Readonly<Record<string, string | undefined>>,
    prefix = ''
): string | undefined {
    const dsn = env[`${prefix}SENTRY_DSN`]
    const legacyDsn = env[`${prefix}GLITCHTIP_DSN`]

    if (dsn || !legacyDsn) {
        return dsn
    }

    if (!warnedLegacyDsn) {
        warnedLegacyDsn = true
        console.warn(
            `${prefix}GLITCHTIP_DSN is deprecated; rename it to ${prefix}SENTRY_DSN.`
        )
    }

    return legacyDsn
}
