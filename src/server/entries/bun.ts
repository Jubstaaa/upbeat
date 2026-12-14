import { serveStatic } from '@hono/bun'
import { sentry } from '@sentry/hono/bun'
import { Hono } from 'hono'

import { sentryDsn, sentryOptions } from '@/lib/sentry'
import { getConfig } from '@/server/config/config'
import { ASSET_CACHE_CONTROL, securityHeaders } from '@/server/security-headers'
import { createApp } from '@/server/server'
import { getStatus } from '@/server/status/status'

const CLIENT_DIR = './dist/client'

const app = new Hono()

app.use(sentry(app, { ...sentryOptions, dsn: sentryDsn(process.env) }))
app.use(securityHeaders)
app.use('/assets/*', async (c, next) => {
    await next()
    c.header('Cache-Control', ASSET_CACHE_CONTROL)
})
app.route('/', createApp({ getConfig, getStatus }))
app.use('*', serveStatic({ root: CLIENT_DIR }))
app.notFound(async c =>
    c.html(await Bun.file(`${CLIENT_DIR}/404.html`).text(), 404)
)

export default { fetch: app.fetch, port: Number(process.env.PORT ?? 3000) }
