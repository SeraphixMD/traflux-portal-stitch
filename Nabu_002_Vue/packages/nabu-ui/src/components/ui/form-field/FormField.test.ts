import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import FormField from '@/components/ui/form-field/FormField.vue'

describe('FormField', () => {
	it('renders label text', () => {
		const wrapper = mount(FormField, {
			props: {
				label: 'Email',
				id: 'email',
			},
			slots: {
				default: '<input id="email" />',
			},
		})

		expect(wrapper.text()).toContain('Email')
	})

	it('shows error text when error prop is set', () => {
		const wrapper = mount(FormField, {
			props: {
				label: 'Password',
				error: 'Password is required',
			},
			slots: {
				default: '<input />',
			},
		})

		const alert = wrapper.get('[role="alert"]')
		expect(alert.text()).toBe('Password is required')
	})

	it('shows required asterisk when required', () => {
		const wrapper = mount(FormField, {
			props: {
				label: 'Name',
				required: true,
			},
			slots: {
				default: '<input />',
			},
		})

		expect(wrapper.find('[aria-hidden="true"]').text()).toBe('*')
	})
})
