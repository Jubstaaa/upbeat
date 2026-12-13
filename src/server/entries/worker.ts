import { sentry } from '@sentry/hono/cloudflare'
import { Hono } from 'hono'

import { sentryOptions } from '@/lib/sentry'
import { getConfig } from '@/server/config/config'
import { createApp } from '@/server/server'
import { getStatus } from '@/server/status/status'

interface Bindings {
    GLITCHTIP_DSN?: string
}

const app = new Hono<{ Bindings: Bindings }>()

app.use(
    sentry(app, env => ({
        ...sentryOptions,
        dsn: env.GLITCHTIP_DSN,
    }))
)
app.route('/', createApp({ getConfig, getStatus }))

export default app
