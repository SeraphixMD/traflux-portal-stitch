import { ref, unref } from 'vue'
import { defineStore } from 'pinia'

import { TranslationService } from '@/client'
import i18n from '@/plugins/i18n'

export const useTranslationStore = defineStore('translations', () => {
	const isLoaded = ref(false)

	async function load() {
		try {
			const result = await TranslationService.nabuCmsCoreV2TranslationList()
			const messages: Record<string, string> = {}

			for (const entry of result.translations ?? []) {
				messages[entry.name] = entry.translation
			}

			i18n.global.mergeLocaleMessage(unref(i18n.global.locale), messages)
			isLoaded.value = true
		}
		catch {
			// Public endpoint; leave isLoaded false on failure
		}

		return isLoaded.value
	}

	return {
		isLoaded,
		load,
	}
})
