import { describe, expect, it } from 'vitest'

import { errorMessage } from './error-message'

describe('errorMessage', () => {
    it('reads the message of an Error', () => {
        expect(errorMessage(new Error('timeout'))).toBe('timeout')
    })

    it('stringifies anything else', () => {
        expect(errorMessage('plain')).toBe('plain')
        expect(errorMessage(404)).toBe('404')
        expect(errorMessage(null)).toBe('null')
    })
})
