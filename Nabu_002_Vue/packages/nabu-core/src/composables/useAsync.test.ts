import { describe, expect, it } from 'vitest'

import { useAsync } from '@/composables/useAsync'

describe('useAsync', () => {
	it('sets data and status success on success', async () => {
		const { data, status, execute } = useAsync(async () => {
			return ['item']
		})

		const result = await execute()

		expect(result).toEqual(['item'])
		expect(data.value).toEqual(['item'])
		expect(status.value).toBe('success')
	})

	it('sets error and status error on throw, returns null', async () => {
		const { error, status, execute } = useAsync(async () => {
			throw new Error('failed')
		})

		const result = await execute()

		expect(result).toBeNull()
		expect(error.value).toBeInstanceOf(Error)
		expect(status.value).toBe('error')
	})

	it('sets status empty for empty array result', async () => {
		const { status, execute } = useAsync(async () => {
			return [] as string[]
		})

		await execute()

		expect(status.value).toBe('empty')
	})

	it('keeps success status and previous data while re-executing (stale-while-revalidate)', async () => {
		let resolveSecond: (value: string[]) => void = () => {}
		let call = 0
		const { data, status, isRevalidating, execute } = useAsync(async () => {
			call += 1
			if (call === 1) {
				return ['first']
			}

			return new Promise<string[]>((resolve) => {
				resolveSecond = resolve
			})
		})

		await execute()
		expect(status.value).toBe('success')
		expect(isRevalidating.value).toBe(false)

		const second = execute()
		expect(status.value).toBe('success')
		expect(isRevalidating.value).toBe(true)
		expect(data.value).toEqual(['first'])

		resolveSecond(['second'])
		await second
		expect(status.value).toBe('success')
		expect(isRevalidating.value).toBe(false)
		expect(data.value).toEqual(['second'])
	})

	it('shows loading, not stale content, when retrying after an error', async () => {
		let call = 0
		const { status, isRevalidating, execute } = useAsync(async () => {
			call += 1
			if (call === 1) {
				throw new Error('failed')
			}

			return new Promise<string[]>(() => {})
		})

		await execute()
		expect(status.value).toBe('error')

		void execute()
		expect(status.value).toBe('loading')
		expect(isRevalidating.value).toBe(false)
	})
})
