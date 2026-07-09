import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import SortableTableHead from '@/components/ui/table/SortableTableHead.vue'

describe('SortableTableHead', () => {
	it('renders label and asc chevron when orderBy has field asc', () => {
		const wrapper = mount(SortableTableHead, {
			props: {
				label: 'Name',
				field: 'x',
				orderBy: ['x asc'],
			},
		})

		expect(wrapper.text()).toContain('Name')
		expect(wrapper.find('.lucide-chevron-up').exists()).toBe(true)
	})

	it('emits sort with field on click', async () => {
		const wrapper = mount(SortableTableHead, {
			props: {
				label: 'Name',
				field: 'x',
				orderBy: [],
			},
		})

		await wrapper.trigger('click')

		expect(wrapper.emitted('sort')).toEqual([['x']])
	})
})
