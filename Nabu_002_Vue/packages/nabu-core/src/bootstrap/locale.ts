import type { Pinia } from 'pinia'

import { EnvironmentService } from '@/client/services/EnvironmentService'
import { LANGUAGE_MASTERDATA_CATEGORY, readStoredLanguage, toI18nLocale } from '@/locale'
import i18n from '@/plugins/i18n'
import { useAppStore } from '@/stores/app'
import { useMasterdataStore } from '@/stores/masterdata'

export type LocaleBootstrapOptions = {
	/** When true, always use {@link defaultLanguage} and ignore localStorage / environment. */
	fixedLanguage?: boolean
	/** Default or fixed language tag from masterdata (e.g. `nl-BE`). */
	defaultLanguage?: string
}

function resolveInitialLanguage(pinia: Pinia, defaultLanguage: string): string {
	const stored = readStoredLanguage()
	if (stored) {
		return stored
	}

	const masterdataStore = useMasterdataStore(pinia)
	const fromMasterdata = masterdataStore.list(LANGUAGE_MASTERDATA_CATEGORY)[0]?.name
	if (fromMasterdata) {
		return fromMasterdata
	}

	return defaultLanguage
}

/** Align vue-i18n + html lang with the active masterdata language before the first translation fetch. */
export async function applyInitialLocale(pinia: Pinia, options: LocaleBootstrapOptions = {}) {
	const appStore = useAppStore(pinia)
	const fixedLanguage = options.fixedLanguage ?? false
	const defaultLanguage = options.defaultLanguage ?? 'en'

	if (fixedLanguage) {
		appStore.language = defaultLanguage
	}
	else {
		try {
			const environment = await EnvironmentService.get()
			if (!readStoredLanguage() && environment.currentLanguage?.name) {
				appStore.language = environment.currentLanguage.name
			}
			else {
				appStore.language = resolveInitialLanguage(pinia, defaultLanguage)
			}
		}
		catch {
			appStore.language = resolveInitialLanguage(pinia, defaultLanguage)
		}
	}

	i18n.global.locale.value = toI18nLocale(appStore.language)

	if (typeof document !== 'undefined') {
		document.documentElement.lang = appStore.language
	}
}
