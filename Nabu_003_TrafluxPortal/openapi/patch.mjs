// Drops query parameters that collide with a same-named path parameter on the same
// operation — the backend swagger exposes CRUD filters that duplicate the path param
// (e.g. contextId on /api/otr/{contextId}/reportMission), and openapi-typescript-codegen
// generates invalid TS for the collision (EVALUATION.md E13).
import { readFileSync, writeFileSync } from 'node:fs'

const [input, output] = process.argv.slice(2)
const doc = JSON.parse(readFileSync(input, 'utf8'))

let dropped = 0
for (const methods of Object.values(doc.paths ?? {})) {
	for (const operation of Object.values(methods)) {
		if (!operation || !Array.isArray(operation.parameters)) {
			continue
		}
		const pathNames = new Set(operation.parameters.filter((p) => p.in === 'path').map((p) => p.name))
		const before = operation.parameters.length
		operation.parameters = operation.parameters.filter((p) => p.in !== 'query' || !pathNames.has(p.name))
		dropped += before - operation.parameters.length
	}
}

writeFileSync(output, JSON.stringify(doc))
console.log(`[openapi] patched swagger: dropped ${dropped} colliding query parameter(s)`)
