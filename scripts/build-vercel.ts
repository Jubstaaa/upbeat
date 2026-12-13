import { cp, rm, writeFile } from 'node:fs/promises'

import { SERVER_ROUTES } from '../src/server/routes'
import { getHeaderRules } from '../src/server/security-headers'

const OUTPUT = '.vercel/output'
const FUNCTION = `${OUTPUT}/functions/api.func`

await rm(OUTPUT, { force: true, recursive: true })
await cp('dist/client', `${OUTPUT}/static`, { recursive: true })
await rm(`${OUTPUT}/static/_headers`)

const result = await Bun.build({
    entrypoints: ['src/server/entries/vercel.ts'],
    format: 'esm',
    minify: true,
    naming: 'index.mjs',
    outdir: FUNCTION,
    target: 'node',
})

if (!result.success) {
    throw new AggregateError(result.logs, 'Vercel function build failed')
}

await writeFile(
    `${FUNCTION}/.vc-config.json`,
    JSON.stringify({
        handler: 'index.mjs',
        launcherType: 'Nodejs',
        runtime: 'nodejs26.x',
        shouldAddHelpers: false,
    })
)

const toPattern = (path: string): string =>
    path.replaceAll('.', '\\.').replaceAll('*', '.*')

const headerRoutes = (await getHeaderRules()).map(({ headers, path }) => ({
    continue: true,
    headers,
    src: `^${toPattern(path)}$`,
}))

await writeFile(
    `${OUTPUT}/config.json`,
    JSON.stringify({
        routes: [
            ...headerRoutes,
            {
                dest: '/api',
                src: `^(?:${SERVER_ROUTES.map(toPattern).join('|')})$`,
            },
            { handle: 'filesystem' },
            { dest: '/404.html', src: '/.*', status: 404 },
        ],
        version: 3,
    })
)
