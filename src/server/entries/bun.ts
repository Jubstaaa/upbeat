import { serveStatic } from '@hono/bun'
import { glitchtipOptions } from '@jubstaa/glitchtip'
import { sentry } from '@sentry/hono/bun'
import { Hono } from 'hono'

import { getConfig } from '@/server/config/config'
import { ASSET_CACHE_CONTROL, securityHeaders } from '@/server/security-headers'
import { createApp } from '@/server/server'
import { getStatus } from '@/server/status/status'

const CLIENT_DIR = './dist/client'

const app = new Hono()
app.use(sentry(app, { ...glitchtipOptions, dsn: process.env.GLITCHTIP_DSN }))
app.use(securityHeaders)
app.use('/assets/*', async (c, next) => {
    await next()
    c.header('Cache-Control', ASSET_CACHE_CONTROL)
})
app.route('/', createApp({ getConfig, getStatus }))
app.use('*', serveStatic({ root: CLIENT_DIR }))
app.get('*', serveStatic({ path: `${CLIENT_DIR}/index.html` }))

export default { fetch: app.fetch, port: Number(process.env.PORT ?? 3000) }
