import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import CheckboxField from './CheckboxField.vue'

describe('CheckboxField', () => {
	it('associates the label with the checkbox and toggles the model', async () => {
		const wrapper = mount(CheckboxField, {
			props: {
				label: 'Stay signed in',
				modelValue: false,
				'onUpdate:modelValue': (value: boolean) => wrapper.setProps({ modelValue: value }),
			},
		})

		const label = wrapper.get('label')
		const checkbox = wrapper.get('[role="checkbox"]')

		expect(label.text()).toBe('Stay signed in')
		expect(label.attributes('for')).toBe(checkbox.attributes('id'))
		expect(label.attributes('for')).toBeTruthy()

		await checkbox.trigger('click')
		expect(wrapper.props('modelValue')).toBe(true)
	})
})
