import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import PaginationBar from '@/components/common/PaginationBar.vue'
import i18n from '@/test/i18n'

describe('PaginationBar', () => {
	it('disables previous when hasPrevious is false', () => {
		const wrapper = mount(PaginationBar, {
			props: {
				hasPrevious: false,
				hasNext: true,
				current: 1,
				total: 3,
			},
			global: {
				plugins: [i18n],
			},
		})

		const buttons = wrapper.findAll('button')
		expect(buttons[0]?.attributes('disabled')).toBeDefined()
	})

	it('emits next on next click and shows page label', async () => {
		const wrapper = mount(PaginationBar, {
			props: {
				hasPrevious: true,
				hasNext: true,
				current: 2,
				total: 5,
			},
			global: {
				plugins: [i18n],
			},
		})

		expect(wrapper.text()).toContain('Page 2 of 5')

		const buttons = wrapper.findAll('button')
		await buttons[1]?.trigger('click')

		expect(wrapper.emitted('next')).toHaveLength(1)
	})

	it('spins the clicked button and disables both while loading', async () => {
		const wrapper = mount(PaginationBar, {
			props: {
				hasPrevious: true,
				hasNext: true,
				current: 2,
				total: 5,
				loading: false,
			},
			global: {
				plugins: [i18n],
			},
		})

		const buttons = wrapper.findAll('button')
		await buttons[1]?.trigger('click')
		await wrapper.setProps({ loading: true })

		expect(buttons[1]?.attributes('aria-busy')).toBe('true')
		expect(buttons[1]?.find('svg').exists()).toBe(true)
		expect(buttons[0]?.attributes('disabled')).toBeDefined()
		expect(buttons[0]?.attributes('aria-busy')).toBeUndefined()

		// settles: spinner clears, a later non-click load must not respin it
		await wrapper.setProps({ loading: false })
		await wrapper.setProps({ loading: true })
		expect(buttons[1]?.attributes('aria-busy')).toBeUndefined()
	})
})
