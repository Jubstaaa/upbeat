import { getConfig } from '@/server/config/config'
import { createApp } from '@/server/server'
import { getStatus } from '@/server/status/status'

export default createApp({ getConfig, getStatus })
