import { getRequestListener } from '@hono/node-server'
import { init, sentry } from '@sentry/hono/node'
import { Hono } from 'hono'

import { sentryDsn, sentryOptions } from '@/lib/sentry'
import { getConfig } from '@/server/config/config'
import { createApp } from '@/server/server'
import { getStatus } from '@/server/status/status'

init({ ...sentryOptions, dsn: sentryDsn(process.env) })

const app = new Hono()

app.use(sentry(app))
app.route('/', createApp({ getConfig, getStatus }))

export default getRequestListener(app.fetch)
