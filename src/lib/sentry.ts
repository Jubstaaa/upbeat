import type { ErrorEvent, Options } from '@sentry/core'

const SESSION_INTEGRATIONS = new Set([
    'BrowserSession',
    'Http.Server',
    'ProcessSession',
])

export const sentryOptions = {
    beforeSend: withoutServerName,
    dataCollection: {
        cookies: false,
        databaseQueryData: false,
        genAI: { inputs: false, outputs: false },
        graphQL: { document: false, variables: false },
        httpBodies: [],
        httpHeaders: false,
        stackFrameVariables: false,
        urlQueryParams: false,
        userInfo: false,
    },
    denyUrls: [
        /^chrome-extension:\/\//,
        /^moz-extension:\/\//,
        /^safari(-web)?-extension:\/\//,
    ],
    ignoreErrors: [
        'ResizeObserver loop completed with undelivered notifications.',
        'ResizeObserver loop limit exceeded',
        'AbortError',
        'The operation was aborted',
        'The user aborted a request',
        'Non-Error promise rejection captured',
    ],
    integrations: integrations =>
        integrations.filter(({ name }) => !SESSION_INTEGRATIONS.has(name)),
    maxBreadcrumbs: 0,
    sendClientReports: false,
} satisfies Options

function withoutServerName(event: ErrorEvent): ErrorEvent {
    delete event.server_name

    return event
}
