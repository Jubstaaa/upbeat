import { cloudflare } from '@cloudflare/vite-plugin'
import { sentryVitePlugin } from '@sentry/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { defineConfig } from 'vite'

import { headersFile } from './scripts/headers-plugin'
import { sentryDsn } from './src/lib/sentry'

const browserSentryDsn = sentryDsn(process.env, 'VITE_')

if (browserSentryDsn) {
    process.env.VITE_SENTRY_DSN = browserSentryDsn
}

export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
        cloudflare(),
        headersFile(),
        sentryVitePlugin({ telemetry: false }),
    ],
    resolve: {
        alias: {
            '@': path.resolve(import.meta.dirname, './src'),
        },
    },
})
