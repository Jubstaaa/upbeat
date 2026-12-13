import type { ErrorEvent } from '@sentry/core'

import { describe, expect, it } from 'vitest'

import { sentryOptions } from '@/lib/sentry'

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
