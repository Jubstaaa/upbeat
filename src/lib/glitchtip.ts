import { glitchtipOptions } from '@jubstaa/glitchtip'
import * as Sentry from '@sentry/react'

export function initGlitchtip(dsn: string): void {
    Sentry.init({ ...glitchtipOptions, dsn })
}
