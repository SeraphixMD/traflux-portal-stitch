import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import Switch from './Switch.vue'

describe('Switch', () => {
	it('emits update:modelValue when toggled', async () => {
		const wrapper = mount(Switch, {
			props: {
				modelValue: false,
			},
		})

		await wrapper.get('button').trigger('click')

		expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
	})
})
