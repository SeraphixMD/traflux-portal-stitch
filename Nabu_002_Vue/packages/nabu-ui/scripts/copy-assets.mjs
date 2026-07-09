import { copyFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')

mkdirSync(resolve(root, 'dist'), { recursive: true })
copyFileSync(resolve(root, 'src/styles/tokens.css'), resolve(root, 'dist/tokens.css'))

console.log('[nabu-ui] copied tokens.css -> dist/tokens.css')
