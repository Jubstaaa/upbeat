import { sentry } from '@sentry/hono/cloudflare'
import { Hono } from 'hono'

import { sentryDsn, sentryOptions } from '@/lib/sentry'
import { getConfig } from '@/server/config/config'
import { createApp } from '@/server/server'
import { getStatus } from '@/server/status/status'

type Bindings = Partial<Record<'GLITCHTIP_DSN' | 'SENTRY_DSN', string>>

const app = new Hono<{ Bindings: Bindings }>()

app.use(
    sentry(app, env => ({
        ...sentryOptions,
        dsn: sentryDsn(env),
        ...(import.meta.env.VITE_RELEASE_ID
            ? { release: import.meta.env.VITE_RELEASE_ID }
            : {}),
    }))
)
app.route('/', createApp({ getConfig, getStatus }))

export default app
