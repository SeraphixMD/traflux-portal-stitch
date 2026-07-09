import { computed, ref, type ComputedRef, type Ref } from 'vue'

export type AsyncStatus = 'idle' | 'loading' | 'error' | 'empty' | 'success'

function defaultIsEmpty<T>(data: T): boolean {
	if (data === null || data === undefined) {
		return true
	}

	if (Array.isArray(data)) {
		return data.length === 0
	}

	if (typeof data === 'object') {
		const results = (data as { results?: unknown }).results
		if (Array.isArray(results)) {
			return results.length === 0
		}
	}

	return false
}

export function useAsync<T>(
	fn: (...args: any[]) => Promise<T>,
	options?: { immediate?: boolean; isEmpty?: (data: T) => boolean },
) {
	const data = ref<T | null>(null) as Ref<T | null>
	const error = ref<unknown | null>(null)
	const isLoading = ref(false)
	const hasExecuted = ref(false)
	const lastSettledStatus = ref<AsyncStatus>('idle')
	let latestCallId = 0

	const isEmptyCheck = options?.isEmpty ?? defaultIsEmpty

	const isEmpty: ComputedRef<boolean> = computed(() => {
		if (!hasExecuted.value || isLoading.value) {
			return false
		}

		if (error.value !== null) {
			return false
		}

		return isEmptyCheck(data.value as T)
	})

	/** True while re-executing with previously settled content still on screen. */
	const isRevalidating: ComputedRef<boolean> = computed(() => {
		return isLoading.value
			&& (lastSettledStatus.value === 'success' || lastSettledStatus.value === 'empty')
	})

	const status: ComputedRef<AsyncStatus> = computed(() => {
		if (isLoading.value) {
			// Stale-while-revalidate: keep showing settled content during re-execution
			// instead of flashing the loading state (and unmounting the content).
			if (isRevalidating.value) {
				return lastSettledStatus.value
			}

			return 'loading'
		}

		if (error.value !== null) {
			return 'error'
		}

		if (!hasExecuted.value) {
			return 'idle'
		}

		if (isEmptyCheck(data.value as T)) {
			return 'empty'
		}

		return 'success'
	})

	async function execute(...args: any[]): Promise<T | null> {
		const callId = ++latestCallId
		isLoading.value = true
		error.value = null

		try {
			const result = await fn(...args)

			if (callId !== latestCallId) {
				return null
			}

			hasExecuted.value = true
			data.value = result
			isLoading.value = false
			lastSettledStatus.value = isEmptyCheck(result) ? 'empty' : 'success'
			return result
		}
		catch (err) {
			if (callId !== latestCallId) {
				return null
			}

			hasExecuted.value = true
			error.value = err
			isLoading.value = false
			lastSettledStatus.value = 'error'
			return null
		}
	}

	if (options?.immediate) {
		void execute()
	}

	return {
		data,
		error,
		isLoading,
		isRevalidating,
		isEmpty,
		status,
		execute,
	}
}
