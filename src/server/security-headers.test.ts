import { describe, expect, it } from 'vitest'

import {
    ASSET_CACHE_CONTROL,
    getHeaderRules,
    reportingOrigins,
    serializeHeadersFile,
} from './security-headers'

describe('reportingOrigins', () => {
    it('lets the page reach the error tracker of the DSN it was built with', () => {
        expect(reportingOrigins('https://key@errors.example.com/7')).toEqual([
            'https://errors.example.com',
        ])
    })

    it.each([undefined, '', 'not a dsn'])('adds nothing for %s', dsn => {
        expect(reportingOrigins(dsn)).toEqual([])
    })
})

describe('getHeaderRules', () => {
    it('puts the hardening headers on every path under canonical names', async () => {
        const [all] = await getHeaderRules()

        expect(all?.path).toBe('/*')
        expect(all?.headers['Content-Security-Policy']).toContain(
            "default-src 'self'"
        )
        expect(all?.headers['X-Content-Type-Options']).toBe('nosniff')
        expect(all?.headers['X-DNS-Prefetch-Control']).toBe('off')
        expect(all?.headers['X-XSS-Protection']).toBe('0')
        expect(all?.headers['Strict-Transport-Security']).toBe(
            'max-age=31536000'
        )
    })

    it('caches built assets forever', async () => {
        const rules = await getHeaderRules()

        expect(rules.find(rule => rule.path === '/assets/*')?.headers).toEqual({
            'Cache-Control': ASSET_CACHE_CONTROL,
        })
    })
})

describe('serializeHeadersFile', () => {
    it('writes one block per path, headers indented, blocks separated by a blank line', () => {
        expect(
            serializeHeadersFile([
                { headers: { 'X-A': '1', 'X-B': '2' }, path: '/*' },
                { headers: { 'X-C': '3' }, path: '/assets/*' },
            ])
        ).toBe('/*\n  X-A: 1\n  X-B: 2\n\n/assets/*\n  X-C: 3\n')
    })
})
