import { getRequestListener } from '@hono/node-server'
import { glitchtipOptions } from '@jubstaa/glitchtip'
import { init, sentry } from '@sentry/hono/node'
import { Hono } from 'hono'

import { getConfig } from '@/server/config/config'
import { createApp } from '@/server/server'
import { getStatus } from '@/server/status/status'

init({ ...glitchtipOptions, dsn: process.env.GLITCHTIP_DSN })

const app = new Hono()
app.use(sentry(app))
app.route('/', createApp({ getConfig, getStatus }))

export default getRequestListener(app.fetch)
