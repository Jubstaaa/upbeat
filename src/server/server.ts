import type { Context } from 'hono'

import { Hono } from 'hono'
import { cache } from 'hono/cache'
import { validator } from 'hono/validator'
import { z } from 'zod'

import type { SiteConfig } from '@/server/config/config.types'
import type { StatusResponse, StatusResult } from '@/shared/status/status.types'

import { errorMessage } from '@/lib/error-message'
import { getBadgeContent, renderBadge } from '@/server/badge/badge'
import { renderFeed } from '@/server/feed/feed'
import { securityHeaders } from '@/server/security-headers'

interface ServerDeps {
    getConfig: () => SiteConfig
    getStatus: () => Promise<StatusResult>
}

const CACHE_CONTROL = 'public, max-age=60'
const CACHED_ROUTES: Record<string, readonly string[]> = {
    '/api/status': [],
    '/badge.svg': ['monitor'],
    '/feed.xml': [],
}
const MONITOR_ID_MAX = 100

const badgeQuery = z.object({
    monitor: z
        .string()
        .max(MONITOR_ID_MAX)
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
        .optional(),
})

export function createApp({ getConfig, getStatus }: ServerDeps): Hono {
    const app = new Hono()

    const loadStatus = (): Promise<StatusResult> =>
        getStatus().catch((error: unknown) => {
            console.error(
                `upbeat: could not build the status (${errorMessage(error)})`
            )

            return { kind: 'error' }
        })

    app.use(securityHeaders)

    app.get('/up', c => c.text('OK', 200, { 'Cache-Control': 'no-store' }))

    if (typeof caches !== 'undefined') {
        for (const [route, params] of Object.entries(CACHED_ROUTES)) {
            app.get(
                route,
                cache({
                    cacheControl: CACHE_CONTROL,
                    cacheName: 'upbeat',
                    keyGenerator: c => cacheKey(c, params),
                    wait: false,
                })
            )
        }
    }

    app.get('/api/status', async c => {
        const { accentColor, description, logo, title } = getConfig()
        const result = await loadStatus()
        const body: StatusResponse = {
            result,
            site: { accentColor, description, logo, title },
        }
        const isOk = result.kind === 'ok'

        return c.json(body, isOk ? 200 : 503, {
            'Cache-Control': isOk ? CACHE_CONTROL : 'no-store',
        })
    })

    app.get(
        '/badge.svg',
        validator('query', (value, c) => {
            const parsed = badgeQuery.safeParse(value)

            return parsed.success
                ? parsed.data
                : c.text('Invalid monitor id', 400)
        }),
        async c => {
            const { monitor } = c.req.valid('query')
            const svg = renderBadge(
                getBadgeContent(await loadStatus(), monitor ?? null)
            )

            return c.body(svg, 200, {
                'Cache-Control': CACHE_CONTROL,
                'Content-Type': 'image/svg+xml; charset=utf-8',
            })
        }
    )

    app.get('/feed.xml', async c => {
        const config = getConfig()
        const result = await loadStatus()
        const xml = renderFeed({
            data: result.kind === 'ok' ? result.data : null,
            now: Math.floor(Date.now() / 1_000),
            siteUrl: config.url ?? new URL(c.req.url).origin,
            title: config.title,
        })

        return c.body(xml, 200, {
            'Cache-Control': CACHE_CONTROL,
            'Content-Type': 'application/atom+xml; charset=utf-8',
        })
    })

    return app
}

function cacheKey(c: Context, params: readonly string[]): string {
    const url = new URL(c.req.url)
    const kept = new URLSearchParams()

    for (const name of params) {
        const value = url.searchParams.get(name)

        if (value !== null) {
            kept.set(name, value)
        }
    }

    url.search = kept.toString()

    return url.href
}
