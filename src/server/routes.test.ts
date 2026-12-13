import { describe, expect, it } from 'vitest'
import { unstable_readConfig } from 'wrangler'

import { SERVER_ROUTES } from './routes'

describe('SERVER_ROUTES', () => {
    it('is what Cloudflare runs the Worker first for', () => {
        const config = unstable_readConfig(
            { config: 'wrangler.jsonc', env: 'production' },
            { hideWarnings: true }
        )

        expect(config.assets?.run_worker_first).toEqual(SERVER_ROUTES)
    })
})
