/**
 * Shared post-processor for app API clients generated with openapi-typescript-codegen.
 *
 * Every Nabu app generates ONLY its own (domain) swagger, then runs this script so the
 * generated services reuse the shared OpenAPI runtime + auth/401 interceptor shipped by
 * `@cubitec/nabu-core/client`. That keeps a single source of truth for the request layer
 * and a single `OpenAPI` config object across the whole app.
 *
 * What it does:
 *   1. Deletes the generated `core/` runtime (apps must not ship their own).
 *   2. Re-points generated `../core/*` imports at `@cubitec/nabu-core/client`.
 *   3. Rewrites the generated `index.ts` runtime re-exports to come from core.
 *   4. Drops single-specifier unused imports (e.g. the stray `binary`) that trip
 *      `noUnusedLocals`.
 *
 * Usage:
 *   node node_modules/@cubitec/nabu-core/... ? no — copy this file into the app's
 *   `openapi/` folder (or reference it from a shared location) and run:
 *     node ./openapi/postprocess.mjs ./src/api/generated
 */
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const generatedRoot = resolve(process.argv[2] ?? './src/api/generated')
const CORE_PKG = '@cubitec/nabu-core/client'

if (!existsSync(generatedRoot)) {
	console.error(`generated dir not found: ${generatedRoot}`)
	process.exit(1)
}

// 1. drop the generated runtime — core owns it
rmSync(resolve(generatedRoot, 'core'), { recursive: true, force: true })

function listTsFiles(dir) {
	const files = []
	for (const entry of readdirSync(dir)) {
		const full = `${dir}/${entry}`
		if (statSync(full).isDirectory()) files.push(...listTsFiles(full))
		else if (entry.endsWith('.ts')) files.push(full)
	}
	return files
}

const importPattern = /^import\s+(?:type\s+)?\{\s*([A-Za-z_$][\w$]*)\s*\}\s+from\s+['"][^'"]+['"];?\s*$/

function toCodeOnly(text) {
	return text
		.replace(/\/\*[\s\S]*?\*\//g, ' ')
		.replace(/\/\/[^\n]*/g, ' ')
		.replace(/(['"`])(?:\\.|(?!\1)[\s\S])*?\1/g, ' ')
}

function referencedElsewhere(name, lines, importLineIndex) {
	const rest = lines.filter((_, index) => index !== importLineIndex).join('\n')
	return new RegExp(`\\b${name}\\b`).test(toCodeOnly(rest))
}

// 2./3. re-point imports + rewrite index runtime re-exports
function repointCoreImports(text) {
	return text
		// `from '../core/OpenAPI'` / `'./core/OpenAPI'` (+ ApiError/CancelablePromise/request/...)
		.replace(/from\s+['"]\.{1,2}\/core\/[A-Za-z]+['"]/g, `from '${CORE_PKG}'`)
}

let changed = 0
for (const file of listTsFiles(generatedRoot)) {
	let text = readFileSync(file, 'utf-8')
	const before = text

	text = repointCoreImports(text)

	// strip single-specifier unused imports
	const lines = text.split('\n')
	const kept = []
	lines.forEach((line, index) => {
		const match = line.match(importPattern)
		if (match && !referencedElsewhere(match[1], lines, index)) return
		kept.push(line)
	})
	text = kept.join('\n')

	if (text !== before) {
		writeFileSync(file, text)
		changed++
	}
}

console.log(`[openapi] postprocessed ${changed} generated file(s); runtime re-points to ${CORE_PKG}`)
