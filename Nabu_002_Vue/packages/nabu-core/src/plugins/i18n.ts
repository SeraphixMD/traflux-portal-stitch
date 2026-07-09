import { createI18n } from 'vue-i18n'

import en from '@/locales/en'
import nl from '@/locales/nl'

const messages = {
	en,
	nl,
}

const datetimeFormats = {
	en: {
		clientDate: { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC' },
		clientDateTime: { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Brussels' },
		localeDate: { dateStyle: 'long', timeZone: 'UTC' },
	},
	nl: {
		clientDate: { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC' },
		clientDateTime: { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Brussels' },
		localeDate: { dateStyle: 'long', timeZone: 'UTC' },
	},
} as const

const numberFormats = {
	en: {
		clientCurrency: { style: 'currency', currency: 'EUR', currencyDisplay: 'code', minimumFractionDigits: 2, maximumFractionDigits: 2 },
		localeCurrency: { style: 'currency', currency: 'EUR' },
		percent: { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 },
		compact: { notation: 'compact', maximumFractionDigits: 1 },
	},
	nl: {
		clientCurrency: { style: 'currency', currency: 'EUR', currencyDisplay: 'code', minimumFractionDigits: 2, maximumFractionDigits: 2 },
		localeCurrency: { style: 'currency', currency: 'EUR' },
		percent: { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 },
		compact: { notation: 'compact', maximumFractionDigits: 1 },
	},
} as const

// Resolves both flat dotted keys (e.g. backend translations) and nested message objects.
function messageResolver(obj: any, key: string): any {
	if (obj === null || obj === undefined) {
		return null
	}

	if (Object.prototype.hasOwnProperty.call(obj, key)) {
		return obj[key]
	}

	let current: any = obj
	for (const part of key.split('.')) {
		if (current === null || current === undefined || typeof current !== 'object') {
			return null
		}

		current = current[part]
	}

	return current ?? null
}

const i18n = createI18n({
	legacy: false,
	locale: 'en',
	fallbackLocale: 'en',
	messages,
	datetimeFormats,
	numberFormats,
	messageResolver,
})

export type AppMessages = Record<string, Record<string, unknown>>

/** Merge an app's messages (per-locale) on top of the framework base messages. */
export function mergeMessages(appMessages: AppMessages) {
	for (const [locale, localeMessages] of Object.entries(appMessages)) {
		i18n.global.mergeLocaleMessage(locale, localeMessages as Record<string, unknown>)
	}
}

export default i18n
