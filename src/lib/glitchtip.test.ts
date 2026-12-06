import { glitchtipOptions } from '@jubstaa/glitchtip'
import { describe, expect, it, vi } from 'vitest'

const sentry = vi.hoisted(() => ({ init: vi.fn() }))

vi.mock('@sentry/react', () => sentry)

const { initGlitchtip } = await import('./glitchtip')

describe('initGlitchtip', () => {
    it('initialises with the shared privacy options', () => {
        initGlitchtip('https://key@errors.example/1')
        expect(sentry.init).toHaveBeenCalledWith({
            ...glitchtipOptions,
            dsn: 'https://key@errors.example/1',
        })
    })
})
