import { describe, expect, it, vi } from 'vitest'

import { sentryOptions } from '@/lib/sentry'

const sentry = vi.hoisted(() => ({ init: vi.fn() }))

vi.mock('@sentry/react', () => sentry)

const { initSentry } = await import('./sentry-browser')

describe('initSentry', () => {
    it('initialises with the privacy options', () => {
        initSentry('https://key@o1.ingest.de.sentry.io/1')
        expect(sentry.init).toHaveBeenCalledWith({
            ...sentryOptions,
            dsn: 'https://key@o1.ingest.de.sentry.io/1',
        })
    })
})
