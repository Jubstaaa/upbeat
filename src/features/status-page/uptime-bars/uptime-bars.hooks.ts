import type { PointerEvent } from 'react'

import { useCallback, useRef, useState } from 'react'

import type { ActiveBar } from './uptime-bars.types'

import { toActiveBar } from './uptime-bars.utils'

export function useActiveBar() {
    const barsRef = useRef<HTMLDivElement>(null)

    const [active, setActive] = useState<ActiveBar | null>(null)

    const handleHover = useCallback((event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'touch') {
            return
        }

        const bar = toActiveBar(event.target, false)

        if (bar) {
            setActive(bar)
        }
    }, [])

    const handlePress = useCallback((event: PointerEvent<HTMLDivElement>) => {
        const bar = toActiveBar(event.target, event.pointerType === 'touch')

        if (bar) {
            setActive(bar)
        }
    }, [])

    const handleLeave = useCallback((event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType !== 'touch') {
            setActive(null)
        }
    }, [])

    const handleOpenChange = useCallback((isOpen: boolean) => {
        if (!isOpen) {
            setActive(null)
        }
    }, [])

    const handlePointerDownOutside = useCallback((event: Event) => {
        if (barsRef.current?.contains(event.target as Node)) {
            event.preventDefault()
        }
    }, [])

    const handleOpenAutoFocus = useCallback((event: Event) => {
        event.preventDefault()
    }, [])

    return {
        active,
        barsRef,
        handleHover,
        handleLeave,
        handleOpenAutoFocus,
        handleOpenChange,
        handlePointerDownOutside,
        handlePress,
    }
}
