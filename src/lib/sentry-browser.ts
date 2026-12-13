import * as Sentry from '@sentry/react'

import { sentryOptions } from '@/lib/sentry'

export function initSentry(dsn: string): void {
    Sentry.init({ ...sentryOptions, dsn })
}
