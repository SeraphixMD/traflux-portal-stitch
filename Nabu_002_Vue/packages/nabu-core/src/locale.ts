/** Preloaded masterdata category for portal languages (see site `masterdata/preloadedCategories`). */
export const LANGUAGE_MASTERDATA_CATEGORY = 'language'

export const LANGUAGE_STORAGE_KEY = 'nabu.language'

/** @deprecated Legacy storage key — migrated on read. */
const LEGACY_LOCALE_STORAGE_KEY = 'nabu.locale'

const LEGACY_APP_LOCALE_TO_LANGUAGE: Record<string, string> = {
	en: 'en',
	nl: 'nl-BE',
}

/** Map a backend / masterdata language tag to a bundled vue-i18n locale. */
export function toI18nLocale(languageName: string | undefined | null): 'en' | 'nl' {
	if (!languageName) {
		return 'en'
	}

	const lower = languageName.toLowerCase()
	if (lower.startsWith('nl')) {
		return 'nl'
	}

	return 'en'
}

export function normalizeStoredLanguage(value: string | null | undefined): string | null {
	if (!value) {
		return null
	}

	if (LEGACY_APP_LOCALE_TO_LANGUAGE[value]) {
		return LEGACY_APP_LOCALE_TO_LANGUAGE[value]
	}

	return value
}

export function readStoredLanguage(): string | null {
	if (typeof localStorage === 'undefined') {
		return null
	}

	return normalizeStoredLanguage(localStorage.getItem(LANGUAGE_STORAGE_KEY))
		?? normalizeStoredLanguage(localStorage.getItem(LEGACY_LOCALE_STORAGE_KEY))
}

export function languageEntryLabel(entry: { name: string; title?: string; label?: string }): string {
	return entry.title || entry.label || entry.name
}
