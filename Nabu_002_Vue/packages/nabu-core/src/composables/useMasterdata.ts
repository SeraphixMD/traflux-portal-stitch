import { computed, type ComputedRef } from 'vue'

import { useMasterdataStore } from '@/stores/masterdata'

/** Resolve masterdata ids to labels, using preloaded entries when available. */
export function useMasterdata() {
	const store = useMasterdataStore()

	return {
		resolve: (ids: string[]) => store.resolve(ids),
		label: (id?: string) => store.label(id),
		entryName: (id?: string) => store.entryName(id),
		labelByName: (category: string, name?: string) => store.labelByName(category, name),
		labelRef: (id?: string): ComputedRef<string> => computed(() => store.label(id)),
		version: computed(() => store.version),
		isPreloaded: computed(() => store.isPreloaded),
	}
}
