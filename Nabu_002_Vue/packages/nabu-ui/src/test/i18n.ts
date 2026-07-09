import { createI18n } from 'vue-i18n'

// Minimal i18n used only by nabu-ui component tests. Production apps provide their
// own i18n instance (see @cubitec/nabu-core). Uses the same flat-dotted-key resolver
// the framework ships so test expectations match runtime behaviour.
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
	messageResolver,
	messages: {
		en: {
			'detail.empty': '-',
			'common.pageOf': 'Page {current} of {total}',
			'common.previous': 'Previous',
			'common.next': 'Next',
			'form.showPassword': 'Show password',
			'form.hidePassword': 'Hide password',
			'form.selectPlaceholder': 'Select…',
			'form.loading': 'Loading…',
			'form.previousMonth': 'Previous month',
			'form.nextMonth': 'Next month',
		},
	},
})

export default i18n
