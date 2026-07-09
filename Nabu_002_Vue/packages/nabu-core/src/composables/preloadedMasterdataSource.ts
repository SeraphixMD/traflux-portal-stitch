import type { EnumerationFetchItem } from '@/composables/useEnumeration'
import type { EnumerationSource } from '@/composables/useEnumeration'
import { useMasterdataStore } from '@/stores/masterdata'
import type { MasterdataEntry } from '@/types/masterdata'

export type PreloadedMasterdataSourceOptions = {
	/** Pin featured entries (priority >= featuredMinPriority) above a divider. */
	groupByPriority?: boolean
	featuredMinPriority?: number
	/** Optional label shown on the divider before non-featured entries. */
	restSectionLabel?: string
}

function entryLabel(entry: MasterdataEntry): string {
	return entry.title || entry.label || entry.name || entry.id
}

function sortEntries(entries: MasterdataEntry[]): MasterdataEntry[] {
	return [...entries].sort((left, right) => {
		const priorityDelta = (right.priority ?? 0) - (left.priority ?? 0)
		if (priorityDelta !== 0) {
			return priorityDelta
		}

		return entryLabel(left).localeCompare(entryLabel(right), undefined, { sensitivity: 'base' })
	})
}

function mapEntries(
	entries: MasterdataEntry[],
	options?: PreloadedMasterdataSourceOptions,
): EnumerationFetchItem[] {
	const sorted = sortEntries(entries)
	const featuredMinPriority = options?.featuredMinPriority ?? 1

	if (!options?.groupByPriority) {
		return sorted.map(entry => ({
			id: entry.id,
			label: entryLabel(entry),
		}))
	}

	const hasFeatured = sorted.some(entry => (entry.priority ?? 0) >= featuredMinPriority)
	const results: EnumerationFetchItem[] = []
	let dividerInserted = false

	for (const entry of sorted) {
		const isFeatured = (entry.priority ?? 0) >= featuredMinPriority

		if (hasFeatured && !dividerInserted && !isFeatured) {
			results.push({
				divider: true,
				label: options?.restSectionLabel,
			})
			dividerInserted = true
		}

		results.push({
			id: entry.id,
			label: entryLabel(entry),
		})
	}

	return results
}

/**
 * Enumeration source backed by preloaded masterdata categories from `/environment`.
 * Matches legacy `masterdata-category-{name}` page-enumerate providers.
 */
export function preloadedMasterdataSource(
	categoryName: string,
	options?: PreloadedMasterdataSourceOptions,
): EnumerationSource {
	return {
		kind: 'operation',
		fetch: async (query, ids) => {
			const store = useMasterdataStore()

			if (ids?.length) {
				const missing = ids.filter(id => id && !store.has(id))
				if (missing.length) {
					await store.resolve(missing)
				}

				return ids
					.filter(Boolean)
					.map(id => ({ id, label: store.label(id) || id }))
			}

			return mapEntries(store.list(categoryName, query), options)
		},
	}
}
