import { describe, expect, it, vi } from 'vitest'

import { useEditableForm } from '@/composables/useEditableForm'

type Entity = { name: string; count: number }

describe('useEditableForm', () => {
	it('load -> startEdit -> mutate -> isDirty -> submit updates data; cancel discards', async () => {
		const entity: Entity = { name: 'Alpha', count: 1 }
		const load = vi.fn(async () => ({ ...entity }))
		const save = vi.fn(async (_draft: Entity) => {})

		const form = useEditableForm<Entity>({ load, save })

		await form.reload()
		expect(form.data.value).toEqual(entity)
		expect(form.isDirty.value).toBe(false)

		form.startEdit()
		expect(form.isEditing.value).toBe(true)
		expect(form.draft.value).toEqual(entity)

		form.draft.value!.name = 'Beta'
		expect(form.isDirty.value).toBe(true)

		await form.submit()
		expect(save).toHaveBeenCalledWith({ name: 'Beta', count: 1 })
		expect(form.data.value).toEqual({ name: 'Beta', count: 1 })
		expect(form.isEditing.value).toBe(false)
		expect(form.isDirty.value).toBe(false)

		form.startEdit()
		form.draft.value!.count = 99
		form.cancel()
		expect(form.isEditing.value).toBe(false)
		expect(form.draft.value).toBeNull()
		expect(form.data.value).toEqual({ name: 'Beta', count: 1 })
	})

	it('discards a stale reload that settles after a newer one', async () => {
		let resolveFirst!: (value: Entity) => void
		const responses: Array<Promise<Entity>> = [
			new Promise((resolve) => { resolveFirst = resolve }),
			Promise.resolve({ name: 'Second', count: 2 }),
		]
		const load = vi.fn(() => responses.shift()!)
		const form = useEditableForm<Entity>({ load, save: async () => {} })

		const first = form.reload()
		const second = form.reload()
		await second
		expect(form.data.value).toEqual({ name: 'Second', count: 2 })
		expect(form.isLoading.value).toBe(false)

		resolveFirst({ name: 'First', count: 1 })
		await first
		expect(form.data.value).toEqual({ name: 'Second', count: 2 })
	})

	it('cancel invalidates an in-flight reload', async () => {
		let resolveLoad!: (value: Entity) => void
		const form = useEditableForm<Entity>({
			load: () => new Promise((resolve) => { resolveLoad = resolve }),
			save: async () => {},
		})

		const pending = form.reload()
		form.cancel()
		expect(form.isLoading.value).toBe(false)

		resolveLoad({ name: 'Late', count: 1 })
		await pending
		expect(form.data.value).toBeNull()
	})
})
