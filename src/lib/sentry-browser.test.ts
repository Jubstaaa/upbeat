import { describe, expect, it, vi } from 'vitest'

import { sentryBrowserOptions } from '@/lib/sentry'

const sentry = vi.hoisted(() => ({ init: vi.fn() }))

vi.mock('@sentry/react', () => sentry)

const { initSentry } = await import('./sentry-browser')

describe('initSentry', () => {
    it('initialises with the privacy options', () => {
        initSentry('https://key@o1.ingest.de.sentry.io/1')
        expect(sentry.init).toHaveBeenCalledWith({
            ...sentryBrowserOptions,
            dsn: 'https://key@o1.ingest.de.sentry.io/1',
        })
    })

    it('tags events with the release when the build passes one', () => {
        initSentry('https://key@o1.ingest.de.sentry.io/1', 'abc123')
        expect(sentry.init).toHaveBeenLastCalledWith({
            ...sentryBrowserOptions,
            dsn: 'https://key@o1.ingest.de.sentry.io/1',
            release: 'abc123',
        })
    })
})
