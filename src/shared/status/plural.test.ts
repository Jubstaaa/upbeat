import { describe, expect, it } from 'vitest'

import { plural } from './plural'

describe('plural', () => {
    it('picks the singular form for exactly one', () => {
        expect(plural(1, 'is', 'are')).toBe('is')
    })

    it('picks the plural form for zero and for several', () => {
        expect(plural(0, 'is', 'are')).toBe('are')
        expect(plural(2, 'is', 'are')).toBe('are')
    })
})
