import { glitchtipOptions } from '@jubstaa/glitchtip'
import { sentry } from '@sentry/hono/cloudflare'
import { Hono } from 'hono'

import { getConfig } from '@/server/config/config'
import { createApp } from '@/server/server'
import { getStatus } from '@/server/status/status'

interface Bindings {
    GLITCHTIP_DSN?: string
}

const app = new Hono<{ Bindings: Bindings }>()
app.use(
    sentry(app, env => ({
        ...glitchtipOptions,
        dsn: env.GLITCHTIP_DSN,
    }))
)
app.route('/', createApp({ getConfig, getStatus }))

export default app
