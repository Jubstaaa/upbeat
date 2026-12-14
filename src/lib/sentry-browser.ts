import * as Sentry from '@sentry/react'

import { sentryBrowserOptions } from '@/lib/sentry'

export function initSentry(dsn: string, release?: string): void {
    Sentry.init({
        ...sentryBrowserOptions,
        dsn,
        ...(release ? { release } : {}),
    })
}
