import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import Button from './Button.vue'

describe('Button', () => {
	it('renders its slot content', () => {
		const wrapper = mount(Button, {
			slots: {
				default: 'Click me',
			},
		})

		expect(wrapper.text()).toContain('Click me')
		expect(wrapper.get('button').classes()).toContain('bg-primary')
	})

	it('replaces the label with a spinner while loading', async () => {
		const wrapper = mount(Button, {
			props: {
				loading: true,
			},
			slots: {
				default: 'Save',
			},
		})

		expect(wrapper.find('svg').exists()).toBe(true)
		expect(wrapper.get('span').classes()).toContain('sr-only')
		expect(wrapper.text()).toContain('Save')
		expect(wrapper.get('button').attributes('aria-busy')).toBe('true')
		expect(wrapper.get('button').attributes('disabled')).toBeDefined()

		await wrapper.setProps({ loading: false })
		expect(wrapper.find('svg').exists()).toBe(false)
		expect(wrapper.get('span').classes()).not.toContain('sr-only')
	})

	it('centers the spinner even when the content is aligned differently', async () => {
		const wrapper = mount(Button, {
			props: {
				class: 'justify-start',
				loading: false,
			},
			slots: {
				default: 'Sign out',
			},
		})

		expect(wrapper.get('button').classes()).toContain('justify-start')

		await wrapper.setProps({ loading: true })
		expect(wrapper.get('button').classes()).toContain('justify-center')
		expect(wrapper.get('button').classes()).not.toContain('justify-start')
	})
})
