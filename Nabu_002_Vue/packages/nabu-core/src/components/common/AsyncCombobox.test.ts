import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import AsyncCombobox from '@/components/common/AsyncCombobox.vue'
import i18n from '@/plugins/i18n'

describe('AsyncCombobox', () => {
	it('selects an option from an operation source', async () => {
		vi.useFakeTimers()

		const fetch = vi.fn(async (q: string, ids?: string[]) => {
			if (ids?.length) {
				return ids.map((id) => ({ id, label: `Label ${id}` }))
			}

			if (q === 'a') {
				return [
					{ id: 'opt-1', label: 'Option One' },
					{ id: 'opt-2', label: 'Option Two' },
				]
			}

			return []
		})

		const wrapper = mount(AsyncCombobox, {
			props: {
				modelValue: null,
				source: {
					kind: 'operation',
					fetch,
				},
			},
			global: {
				plugins: [i18n],
			},
			attachTo: document.body,
		})

		await vi.advanceTimersByTimeAsync(300)
		await flushPromises()

		await wrapper.get('button[role="combobox"]').trigger('click')
		await flushPromises()

		const searchInput = document.body.querySelector('input')
		expect(searchInput).toBeTruthy()
		searchInput!.value = 'a'
		searchInput!.dispatchEvent(new InputEvent('input', { bubbles: true }))
		await vi.advanceTimersByTimeAsync(300)
		await flushPromises()

		expect(document.body.querySelector('[data-testid="combobox-option-opt-1"]')).toBeTruthy()

		const exposed = wrapper.vm as { selectOption: (value: string) => void }
		exposed.selectOption('opt-1')

		expect(wrapper.emitted('update:modelValue')).toContainEqual(['opt-1'])

		wrapper.unmount()
		document.body.innerHTML = ''
		vi.useRealTimers()
	})
})
