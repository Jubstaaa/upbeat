import type { ErrorEvent } from '@sentry/core'

import { describe, expect, it, vi } from 'vitest'

import { sentryDsn, sentryOptions } from '@/lib/sentry'

describe('sentryOptions', () => {
    it('drops the server name from every event', () => {
        const event: ErrorEvent = { server_name: 'host', type: undefined }

        expect(sentryOptions.beforeSend(event)).not.toHaveProperty(
            'server_name'
        )
    })

    it('removes the session integrations', () => {
        const integrations = ['BrowserSession', 'Http.Server', 'Dedupe'].map(
            name => ({ name })
        )

        expect(
            sentryOptions.integrations(integrations).map(({ name }) => name)
        ).toEqual(['Dedupe'])
    })
})

describe('sentryDsn', () => {
    it('reads SENTRY_DSN', () => {
        expect(
            sentryDsn({ GLITCHTIP_DSN: 'legacy', SENTRY_DSN: 'current' })
        ).toBe('current')
    })

    it('falls back to the GLITCHTIP_DSN name and warns once', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

        expect(sentryDsn({ VITE_GLITCHTIP_DSN: 'legacy' }, 'VITE_')).toBe(
            'legacy'
        )
        expect(sentryDsn({ GLITCHTIP_DSN: 'legacy' })).toBe('legacy')
        expect(warn).toHaveBeenCalledOnce()
        expect(warn).toHaveBeenCalledWith(
            'VITE_GLITCHTIP_DSN is deprecated; rename it to VITE_SENTRY_DSN.'
        )
    })

    it('returns nothing when neither name is set', () => {
        expect(sentryDsn({})).toBeUndefined()
    })
})
