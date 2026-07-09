import { ref } from 'vue'

export type EnumerationFetchItem =
	| { id: string; label: string }
	| { divider: true; label?: string }

export type EnumerationOption = {
	value: string
	label: string
	kind: 'option' | 'divider'
}

/**
 * A tenant-agnostic async option source. The caller injects how options are fetched, so
 * core stays decoupled from any app-specific client. Domain layers (e.g. @cubitec/recub
 * or an app) provide thin factories that build an `EnumerationSource` from their own
 * generated services (masterdata, context masterdata, …).
 */
export type EnumerationSource = {
	kind: 'operation'
	fetch: (q: string, ids?: string[]) => Promise<EnumerationFetchItem[]>
}

export function useEnumeration(source: EnumerationSource) {
	const options = ref<EnumerationOption[]>([])
	const loading = ref(false)
	const labelByValue = ref(new Map<string, string>())
	let debounceTimer: ReturnType<typeof setTimeout> | undefined

	function mergeLabels(opts: EnumerationOption[]) {
		const next = new Map(labelByValue.value)
		for (const option of opts) {
			if (option.kind === 'option') {
				next.set(option.value, option.label)
			}
		}
		labelByValue.value = next
	}

	async function fetchOptions(q: string, ids?: string[]): Promise<void> {
		loading.value = true

		try {
			const results = await source.fetch(q, ids)
			const nextOptions: EnumerationOption[] = results.map((result) => {
				if ('divider' in result) {
					return {
						value: '',
						label: result.label ?? '',
						kind: 'divider' as const,
					}
				}

				return {
					value: result.id,
					label: result.label,
					kind: 'option' as const,
				}
			})

			if (!ids?.length) {
				options.value = nextOptions
			}

			mergeLabels(nextOptions)
		}
		catch {
			// leave options/labels as-is
		}
		finally {
			loading.value = false
		}
	}

	function search(q: string): void {
		if (debounceTimer) {
			clearTimeout(debounceTimer)
		}

		debounceTimer = setTimeout(() => {
			void fetchOptions(q)
		}, 300)
	}

	async function resolveLabels(ids: string[]): Promise<void> {
		const missing = ids.filter((id) => id && !labelByValue.value.has(id))
		if (missing.length === 0) {
			return
		}

		await fetchOptions('', missing)
	}

	function labelFor(value: string): string {
		return labelByValue.value.get(value) ?? value
	}

	return {
		options,
		loading,
		search,
		resolveLabels,
		labelFor,
	}
}
