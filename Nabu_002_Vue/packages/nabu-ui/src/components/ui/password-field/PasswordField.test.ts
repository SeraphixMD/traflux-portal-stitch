import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import PasswordField from '@/components/ui/password-field/PasswordField.vue'
import i18n from '@/test/i18n'

describe('PasswordField', () => {
	it('toggles input type when show/hide button is clicked', async () => {
		const wrapper = mount(PasswordField, {
			props: {
				modelValue: 'secret',
			},
			global: {
				plugins: [i18n],
			},
		})

		const input = wrapper.get('input')
		expect(input.attributes('type')).toBe('password')

		await wrapper.get('button[aria-label="Show password"]').trigger('click')
		expect(wrapper.get('input').attributes('type')).toBe('text')

		await wrapper.get('button[aria-label="Hide password"]').trigger('click')
		expect(wrapper.get('input').attributes('type')).toBe('password')
	})

	it('emits update:modelValue on input', async () => {
		const wrapper = mount(PasswordField, {
			props: {
				modelValue: '',
			},
			global: {
				plugins: [i18n],
			},
		})

		await wrapper.get('input').setValue('new-pass')
		await flushPromises()

		expect(wrapper.emitted('update:modelValue')).toContainEqual(['new-pass'])
	})
})
