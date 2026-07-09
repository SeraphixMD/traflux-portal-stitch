import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { EnvironmentService } from '@/client/services/EnvironmentService'
import { MasterdataService } from '@/client/services/MasterdataService'
import type { MasterdataCategory, MasterdataEntry, MasterdataPayload } from '@/types/masterdata'

function entryLabel(entry: MasterdataEntry): string {
	return entry.title || entry.label || entry.name || entry.id
}

function isMasterdataPayload(value: unknown): value is MasterdataPayload {
	return value !== null && typeof value === 'object' && 'categories' in value
}

export const useMasterdataStore = defineStore('masterdata', () => {
	const entriesById = ref(new Map<string, MasterdataEntry>())
	const categoriesByName = ref(new Map<string, MasterdataCategory>())
	const version = ref(0)
	const isPreloaded = ref(false)
	const isLoading = ref(false)

	const categories = computed(() => [...categoriesByName.value.values()])

	function bump() {
		version.value += 1
	}

	function has(id?: string) {
		return Boolean(id && entriesById.value.has(id))
	}

	function ingestPreloaded(categories: MasterdataCategory[]) {
		const nextCategories = new Map(categoriesByName.value)
		const nextEntries = new Map(entriesById.value)

		for (const category of categories) {
			nextCategories.set(category.name, category)
			if (category.id) {
				nextCategories.set(category.id, category)
			}

			for (const entry of category.entries ?? []) {
				if (!entry.id) {
					continue
				}

				const normalized: MasterdataEntry = {
					...entry,
					label: entryLabel(entry),
				}
				nextEntries.set(entry.id, normalized)
				nextEntries.set(`${category.name}::${entry.name}`, normalized)
			}
		}

		categoriesByName.value = nextCategories
		entriesById.value = nextEntries
		isPreloaded.value = true
		bump()
	}

	/** Load preloaded categories from runtime `/environment` (legacy pagebuilder source). */
	async function loadPreloaded() {
		if (isLoading.value) {
			return
		}

		isLoading.value = true
		try {
			const environment = await EnvironmentService.get()
			const payload = environment.data?.find((item) => item.type === 'masterdata')?.content
			if (isMasterdataPayload(payload) && payload.categories?.length) {
				ingestPreloaded(payload.categories)
			}
		}
		catch {
			// optional bootstrap — views still resolve ids on demand
		}
		finally {
			isLoading.value = false
		}
	}

	/**
	 * Future hook when page configuration carries masterdata preload.
	 * Call after `PagebuilderService.nabuWebPageCoreV2RestConfigurationGet()`.
	 */
	function ingestFromConfigurationPayload(payload: unknown) {
		if (isMasterdataPayload(payload) && payload.categories?.length) {
			ingestPreloaded(payload.categories)
		}
	}

	function list(categoryName: string, query?: string): MasterdataEntry[] {
		const category = categoriesByName.value.get(categoryName)
		const entries = category?.entries ?? []
		const normalizedQuery = query?.trim().toLowerCase()

		if (!normalizedQuery) {
			return entries
		}

		return entries.filter((entry) => {
			const label = entryLabel(entry).toLowerCase()
			return label.includes(normalizedQuery) || entry.name.toLowerCase().includes(normalizedQuery)
		})
	}

	function label(id?: string): string {
		if (!id) {
			return ''
		}

		void version.value
		const entry = entriesById.value.get(id)
		return entry ? entryLabel(entry) : ''
	}

	function entryName(id?: string): string {
		if (!id) {
			return ''
		}

		void version.value
		return entriesById.value.get(id)?.name ?? ''
	}

	/** Lookup by category name + entry name (legacy `category::name` cache key). */
	function labelByName(categoryName: string, entryName?: string): string {
		if (!entryName) {
			return ''
		}

		void version.value
		const entry = entriesById.value.get(`${categoryName}::${entryName}`)
		return entry ? entryLabel(entry) : ''
	}

	async function resolve(ids: string[]): Promise<void> {
		const uncached = ids.filter((id) => id && !entriesById.value.has(id))
		if (!uncached.length) {
			return
		}

		try {
			const response = await MasterdataService.resolve(uncached)
			const nextEntries = new Map(entriesById.value)

			for (const entry of response.results ?? []) {
				if (!entry.id) {
					continue
				}

				nextEntries.set(entry.id, {
					...entry,
					label: entryLabel(entry),
				})
			}

			entriesById.value = nextEntries
			bump()
		}
		catch {
			// leave cache as-is
		}
	}

	function reset() {
		entriesById.value = new Map()
		categoriesByName.value = new Map()
		isPreloaded.value = false
		version.value = 0
	}

	return {
		categories,
		isPreloaded,
		isLoading,
		version,
		has,
		label,
		entryName,
		labelByName,
		list,
		resolve,
		loadPreloaded,
		ingestPreloaded,
		ingestFromConfigurationPayload,
		reset,
	}
})
