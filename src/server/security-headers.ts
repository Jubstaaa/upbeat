import { Hono } from 'hono'
import { secureHeaders } from 'hono/secure-headers'

import { sentryDsn } from '../lib/sentry'

export interface HeaderRule {
    headers: Record<string, string>
    path: string
}

export const ASSET_CACHE_CONTROL = 'public, max-age=31536000, immutable'

export function reportingOrigins(dsn: string | undefined): string[] {
    if (!dsn) {
        return []
    }

    try {
        return [new URL(dsn).origin]
    } catch {
        return []
    }
}

export const securityHeaders = secureHeaders({
    contentSecurityPolicy: {
        baseUri: ["'self'"],
        connectSrc: [
            "'self'",
            'https://cloudflareinsights.com',
            ...reportingOrigins(sentryDsn(process.env, 'VITE_')),
        ],
        defaultSrc: ["'self'"],
        fontSrc: ["'self'", 'data:'],
        formAction: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        objectSrc: ["'none'"],
        scriptSrc: ["'self'", 'https://static.cloudflareinsights.com'],
        styleSrc: ["'self'"],
    },
    crossOriginResourcePolicy: 'cross-origin',
    permissionsPolicy: {
        camera: [],
        geolocation: [],
        microphone: [],
        payment: [],
        usb: [],
    },
    referrerPolicy: 'strict-origin-when-cross-origin',
    strictTransportSecurity: 'max-age=31536000',
    xFrameOptions: false,
})

const ACRONYMS = new Set(['dns', 'xss'])

const canonicalName = (name: string): string =>
    name
        .split('-')
        .map(part =>
            ACRONYMS.has(part)
                ? part.toUpperCase()
                : part.charAt(0).toUpperCase() + part.slice(1)
        )
        .join('-')

export async function getHeaderRules(): Promise<HeaderRule[]> {
    const probe = new Hono().use(securityHeaders).get('*', c => c.body(null))
    const response = await probe.request('/')

    return [
        {
            headers: Object.fromEntries(
                [...response.headers].map(([name, value]) => [
                    canonicalName(name),
                    value,
                ])
            ),
            path: '/*',
        },
        {
            headers: { 'Cache-Control': ASSET_CACHE_CONTROL },
            path: '/assets/*',
        },
    ]
}

export function serializeHeadersFile(rules: HeaderRule[]): string {
    return `${rules
        .map(({ headers, path }) =>
            [
                path,
                ...Object.entries(headers).map(
                    ([name, value]) => `  ${name}: ${value}`
                ),
            ].join('\n')
        )
        .join('\n\n')}\n`
}
