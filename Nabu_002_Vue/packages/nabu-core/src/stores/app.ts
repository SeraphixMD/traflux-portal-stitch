import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import {
	LANGUAGE_STORAGE_KEY,
	readStoredLanguage,
	toI18nLocale,
} from '@/locale'
import i18n from '@/plugins/i18n'
import { useTranslationStore } from '@/stores/translations'

export const useAppStore = defineStore('app', () => {
	/** Active language tag from masterdata (`entry.name`, e.g. `nl-BE`). Sent as `Accept-Language`. */
	const language = ref(readStoredLanguage() ?? 'en')

	/** Bundled vue-i18n locale derived from {@link language}. */
	const locale = computed(() => toI18nLocale(language.value))

	const isDutch = computed(() => language.value.toLowerCase().startsWith('nl'))

	async function setLanguage(languageName: string) {
		if (!languageName || languageName === language.value) {
			return
		}

		language.value = languageName

		if (typeof localStorage !== 'undefined') {
			localStorage.setItem(LANGUAGE_STORAGE_KEY, languageName)
		}

		i18n.global.locale.value = toI18nLocale(languageName)

		if (typeof document !== 'undefined') {
			document.documentElement.lang = languageName
		}

		await useTranslationStore().load()
	}

	/** @deprecated Use {@link setLanguage} with a masterdata `entry.name`. */
	async function setLocale(value: 'en' | 'nl') {
		await setLanguage(value === 'nl' ? 'nl-BE' : 'en')
	}

	return {
		language,
		locale,
		isDutch,
		setLanguage,
		setLocale,
	}
})
