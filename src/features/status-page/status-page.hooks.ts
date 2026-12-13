import { useCallback, useEffect, useSyncExternalStore } from 'react'

import type { StatusData, StatusResponse } from '@/shared/status/status.types'

import { getDocumentTitle, getFavicon } from '@/shared/status/overall'

import { parseHash } from './status-page.utils'

type HashSetter = (value: string) => void

export function useLocationHash(): [string, HashSetter] {
    const hash = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

    const setHash = useCallback((value: string) => {
        const { pathname, search } = window.location

        window.history.replaceState(
            null,
            '',
            value ? `#${encodeURIComponent(value)}` : `${pathname}${search}`
        )
        window.dispatchEvent(new HashChangeEvent('hashchange'))
    }, [])

    return [hash, setHash]
}

export function usePageChrome(
    site: StatusResponse['site'] | undefined,
    data: null | StatusData
) {
    useEffect(() => {
        if (!site) {
            return
        }

        const root = document.documentElement

        document.title = data
            ? getDocumentTitle(data.overall, site.title)
            : site.title
        document
            .querySelector('link[rel="icon"]')
            ?.setAttribute('href', getFavicon(data?.overall ?? null))

        if (site.accentColor) {
            root.dataset.accent = ''
            root.style.setProperty('--accent', site.accentColor)
        }
    }, [data, site])
}

function getServerSnapshot(): string {
    return ''
}

function getSnapshot(): string {
    return parseHash(window.location.hash)
}

function subscribe(onChange: () => void): () => void {
    window.addEventListener('hashchange', onChange)

    return () => {
        window.removeEventListener('hashchange', onChange)
    }
}
