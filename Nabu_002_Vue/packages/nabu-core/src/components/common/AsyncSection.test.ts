import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import AsyncSection from '@/components/common/AsyncSection.vue'
import i18n from '@/plugins/i18n'

describe('AsyncSection', () => {
	it('renders default slot when status is success', () => {
		const wrapper = mount(AsyncSection, {
			props: {
				status: 'success',
			},
			slots: {
				default: 'Content',
			},
			global: {
				plugins: [i18n],
			},
		})

		expect(wrapper.text()).toContain('Content')
	})

	it('shows empty text when status is empty', () => {
		const wrapper = mount(AsyncSection, {
			props: {
				status: 'empty',
			},
			global: {
				plugins: [i18n],
			},
		})

		expect(wrapper.text()).toContain('No data to show.')
	})

	it('emits retry when error retry button is clicked', async () => {
		const wrapper = mount(AsyncSection, {
			props: {
				status: 'error',
			},
			global: {
				plugins: [i18n],
			},
		})

		await wrapper.get('button').trigger('click')

		expect(wrapper.emitted('retry')).toHaveLength(1)
	})

	it('keeps content rendered and dims it while revalidating', () => {
		const wrapper = mount(AsyncSection, {
			props: {
				status: 'success',
				revalidating: true,
			},
			slots: {
				default: 'Content',
			},
			global: {
				plugins: [i18n],
			},
		})

		expect(wrapper.text()).toContain('Content')
		expect(wrapper.attributes('class')).toContain('opacity-60')
		expect(wrapper.attributes('aria-busy')).toBe('true')
	})
})
