import { getActivePinia } from 'pinia'

import type { EnumerationSource } from '@/composables/useEnumeration'
import { preloadedMasterdataSource } from '@/composables/preloadedMasterdataSource'
import { useMasterdataStore } from '@/stores/masterdata'

export type ContextMasterdataFetcher = (
	contextId: string,
	category: string,
	query: string,
	ids?: string[],
) => Promise<Array<{ id: string; label: string }>>

/**
 * Filter options for global masterdata categories (invoiceStatus, invoiceType, …).
 * Uses preloaded `/environment` data first (legacy `masterdata-category-*`),
 * then optional context-scoped list when preload has no entries.
 */
export function masterdataFilterSource(
	category: string,
	contextId?: string | (() => string),
	fetchContext?: ContextMasterdataFetcher,
): EnumerationSource {
	const preloaded = preloadedMasterdataSource(category)

	return {
		kind: 'operation',
		fetch: async (query, ids) => {
			const fromPreload = await preloaded.fetch(query, ids)
			const resolvedContextId = typeof contextId === 'function' ? contextId() : (contextId ?? '')
			if (fromPreload.length > 0 || !resolvedContextId.trim() || !fetchContext) {
				return fromPreload
			}

			return fetchContext(resolvedContextId, category, query, ids)
		},
	}
}

/** Re-run combobox search when preloaded masterdata arrives after first paint. */
export function useMasterdataEnumerationRefresh(search: (q: string) => void) {
	return () => {
		if (!getActivePinia()) {
			return
		}

		const store = useMasterdataStore()
		if (!store.isPreloaded) {
			return
		}

		search('')
	}
}
