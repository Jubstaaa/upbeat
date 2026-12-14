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
} satisfies Options

export const sentryBrowserOptions = {
    ...sharedBrowserOptions,
    integrations: withoutSessions,
} satisfies Options
