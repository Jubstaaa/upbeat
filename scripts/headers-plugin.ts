import type { Plugin } from 'vite'

import {
    getHeaderRules,
    serializeHeadersFile,
} from '../src/server/security-headers'

export function headersFile(): Plugin {
    return {
        async generateBundle() {
            if (this.environment.name !== 'client') {
                return
            }

            this.emitFile({
                fileName: '_headers',
                source: serializeHeadersFile(await getHeaderRules()),
                type: 'asset',
            })
        },
        name: 'upbeat:headers-file',
    }
}
