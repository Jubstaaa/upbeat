import { getRequestListener } from '@hono/node-server'

import { getConfig } from '@/server/config/config'
import { createApp } from '@/server/server'
import { getStatus } from '@/server/status/status'

export default getRequestListener(createApp({ getConfig, getStatus }).fetch)
