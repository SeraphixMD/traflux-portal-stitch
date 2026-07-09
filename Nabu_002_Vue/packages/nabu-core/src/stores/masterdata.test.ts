import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/client/services/EnvironmentService', () => ({
	EnvironmentService: {
		get: vi.fn(),
	},
}))

vi.mock('@/client/services/MasterdataService', () => ({
	MasterdataService: {
		resolve: vi.fn(),
	},
}))

import { EnvironmentService } from '@/client/services/EnvironmentService'
import { MasterdataService } from '@/client/services/MasterdataService'
import { useMasterdataStore } from '@/stores/masterdata'

describe('useMasterdataStore', () => {
	beforeEach(() => {
		setActivePinia(createPinia())
		useMasterdataStore().reset()
		vi.mocked(EnvironmentService.get).mockReset()
		vi.mocked(MasterdataService.resolve).mockReset()
	})

	it('ingests preloaded categories from environment', async () => {
		vi.mocked(EnvironmentService.get).mockResolvedValue({
			scheme: 'http',
			host: 'localhost',
			root: '/',
			cookiePath: '/',
			development: true,
			data: [{
				type: 'masterdata',
				content: {
					categories: [{
						id: 'cat-1',
						name: 'language',
						entries: [{ id: 'e1', name: 'nl', title: 'Dutch' }],
					}],
				},
			}],
		})

		const store = useMasterdataStore()
		await store.loadPreloaded()

		expect(store.isPreloaded).toBe(true)
		expect(store.label('e1')).toBe('Dutch')
		expect(store.list('language')).toHaveLength(1)
	})

	it('returns entry name by id', () => {
		const store = useMasterdataStore()
		store.ingestPreloaded([{
			id: 'cat-1',
			name: 'paymentTiming',
			entries: [{ id: 'e1', name: 'afterwards', title: 'Afterwards' }],
		}])

		expect(store.entryName('e1')).toBe('afterwards')
		expect(store.entryName('missing')).toBe('')
		expect(store.entryName()).toBe('')
	})

	it('resolves labels by category and entry name', async () => {
		const store = useMasterdataStore()
		store.ingestPreloaded([{
			id: 'cat-1',
			name: 'invoiceStatus',
			entries: [{ id: 'e1', name: 'paid', title: 'Paid' }],
		}])

		expect(store.labelByName('invoiceStatus', 'paid')).toBe('Paid')
		expect(store.labelByName('invoiceStatus', 'missing')).toBe('')
	})

	it('resolves uncached ids via API', async () => {
		vi.mocked(MasterdataService.resolve).mockResolvedValue({
			results: [{ id: 'x', name: 'resolved', title: 'Resolved' }],
		})

		const store = useMasterdataStore()
		await store.resolve(['x'])

		expect(store.label('x')).toBe('Resolved')
		expect(MasterdataService.resolve).toHaveBeenCalledWith(['x'])
	})
})
