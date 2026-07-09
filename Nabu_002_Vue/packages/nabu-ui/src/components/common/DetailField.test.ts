import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import DetailField from '@/components/common/DetailField.vue'
import i18n from '@/test/i18n'

describe('DetailField', () => {
	it('renders dash for empty value', () => {
		const wrapper = mount(DetailField, {
			props: {
				label: 'Reference',
				value: null,
			},
			global: {
				plugins: [i18n],
			},
		})

		expect(wrapper.text()).toContain('-')
		expect(wrapper.text()).toContain('Reference')
	})

	it('renders value when provided', () => {
		const wrapper = mount(DetailField, {
			props: {
				label: 'Reference',
				value: 'ABC-123',
			},
			global: {
				plugins: [i18n],
			},
		})

		expect(wrapper.text()).toContain('ABC-123')
	})
})
