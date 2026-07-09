import { describe, expect, it } from 'vitest'

import { normalizeStoredLanguage, toI18nLocale } from '@/locale'

describe('locale', () => {
	it('maps backend language tags to bundled i18n locales', () => {
		expect(toI18nLocale('nl-BE')).toBe('nl')
		expect(toI18nLocale('en-US')).toBe('en')
		expect(toI18nLocale(undefined)).toBe('en')
	})

	it('migrates legacy stored app locales', () => {
		expect(normalizeStoredLanguage('nl')).toBe('nl-BE')
		expect(normalizeStoredLanguage('en')).toBe('en')
		expect(normalizeStoredLanguage('fr-FR')).toBe('fr-FR')
	})
})
