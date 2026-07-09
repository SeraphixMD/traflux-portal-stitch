import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { useEnumeration } from '@/composables/useEnumeration'

describe('useEnumeration', () => {
	it('maps injected fetch results to value/label options', async () => {
		vi.useFakeTimers()
		const fetch = vi.fn().mockResolvedValue([
			{ id: '1', label: 'Alpha Title' },
			{ id: '2', label: 'Beta' },
		])

		const { options, search } = useEnumeration({ kind: 'operation', fetch })

		search('x')
		await vi.advanceTimersByTimeAsync(300)
		await flushPromises()

		expect(fetch).toHaveBeenCalledWith('x', undefined)
		expect(options.value).toEqual([
			{ value: '1', label: 'Alpha Title', kind: 'option' },
			{ value: '2', label: 'Beta', kind: 'option' },
		])

		vi.useRealTimers()
	})

	it('resolveLabels fetches only missing ids and labelFor reads the cache', async () => {
		const fetch = vi.fn().mockResolvedValue([{ id: '7', label: 'Seven' }])
		const { resolveLabels, labelFor } = useEnumeration({ kind: 'operation', fetch })

		await resolveLabels(['7'])

		expect(fetch).toHaveBeenCalledWith('', ['7'])
		expect(labelFor('7')).toBe('Seven')
		expect(labelFor('missing')).toBe('missing')
	})
})
