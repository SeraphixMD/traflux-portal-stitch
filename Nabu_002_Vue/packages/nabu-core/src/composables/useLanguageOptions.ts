import { computed, onMounted } from 'vue'

import { LANGUAGE_MASTERDATA_CATEGORY, languageEntryLabel } from '@/locale'
import { useMasterdataStore } from '@/stores/masterdata'

export type LanguageOption = {
	value: string
	label: string
}

const FALLBACK_OPTIONS: LanguageOption[] = [
	{ value: 'en', label: 'English' },
	{ value: 'nl-BE', label: 'Nederlands' },
]

/** Options for the portal language switcher (preloaded `language` masterdata). */
export function useLanguageOptions() {
	const masterdataStore = useMasterdataStore()

	onMounted(() => {
		if (!masterdataStore.isPreloaded) {
			void masterdataStore.loadPreloaded()
		}
	})

	const options = computed((): LanguageOption[] => {
		void masterdataStore.version

		const entries = masterdataStore.list(LANGUAGE_MASTERDATA_CATEGORY)
		if (entries.length > 0) {
			return entries.map((entry) => ({
				value: entry.name,
				label: languageEntryLabel(entry),
			}))
		}

		return FALLBACK_OPTIONS
	})

	return { options }
}
