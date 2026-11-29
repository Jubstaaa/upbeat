import { describe, expect, it } from 'vitest'

import type { MonitorStatus } from './status.types'

import { summarize } from './summary'

function monitor(state: MonitorStatus['state']): MonitorStatus {
    return { state } as MonitorStatus
}

const WINDOW = { end: 200, name: 'Upgrade', start: 100 }

describe('summarize', () => {
    it('ignores paused monitors', () => {
        expect(
            summarize([monitor('up'), monitor('paused')], [], 50)
        ).toMatchObject({ down: 0, overall: 'operational', watched: 1 })
    })

    it('tells outage from degraded', () => {
        expect(summarize([monitor('down')], [], 50).overall).toBe('outage')
        expect(
            summarize([monitor('down'), monitor('up')], [], 50).overall
        ).toBe('degraded')
    })

    it('counts pending monitors', () => {
        expect(
            summarize([monitor('pending'), monitor('up')], [], 50)
        ).toMatchObject({ pending: 1, watched: 2 })
    })

    it('treats a maintenance window as half open', () => {
        expect(summarize([monitor('down')], [WINDOW], 100).overall).toBe(
            'maintenance'
        )
        expect(summarize([monitor('up')], [WINDOW], 200).overall).toBe(
            'operational'
        )
        expect(summarize([], [WINDOW], 150).activeMaintenance).toBe(WINDOW)
    })
})
