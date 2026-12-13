import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { defineConfig } from 'vite'

import { headersFile } from './scripts/headers-plugin'

export default defineConfig({
    build: {
        sourcemap: true,
    },
    plugins: [react(), tailwindcss(), cloudflare(), headersFile()],
    resolve: {
        alias: {
            '@': path.resolve(import.meta.dirname, './src'),
        },
    },
})
