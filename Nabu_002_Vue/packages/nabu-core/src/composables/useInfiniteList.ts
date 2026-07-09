import type { be_nabu_eai_repository_api_Page } from '@/client'
import { useAsync } from '@/composables/useAsync'
import { computed, ref, type ComputedRef, type Ref } from 'vue'

export type InfiniteListFetcher<TItem> = (params: {
	limit: number
	offset: number
	orderBy: string[]
}) => Promise<{ results?: TItem[]; page?: be_nabu_eai_repository_api_Page }>

export function useInfiniteList<TItem>(
	fetcher: InfiniteListFetcher<TItem>,
	options?: {
		pageSize?: number
		orderBy?: string[]
	},
) {
	const orderBy = ref<string[]>(options?.orderBy ?? [])
	const pageSize = options?.pageSize ?? 20
	const allItems = ref<TItem[]>([]) as Ref<TItem[]>
	const totalRowCount = ref<number | null>(null)
	const offset = ref(0)

	const asyncState = useAsync(() => {
		return fetcher({
			limit: pageSize,
			offset: offset.value,
			orderBy: orderBy.value,
		})
	})

	const items: ComputedRef<TItem[]> = computed(() => allItems.value)

	const totalCount: ComputedRef<number | null> = computed(() => totalRowCount.value)

	const hasMore: ComputedRef<boolean> = computed(() => {
		if (totalRowCount.value === null) return true
		return allItems.value.length < totalRowCount.value
	})

	const isLoading = asyncState.isLoading

	async function loadMore() {
		if (isLoading.value) return
		if (totalRowCount.value !== null && allItems.value.length >= totalRowCount.value) return

		offset.value = allItems.value.length
		const result = await asyncState.execute()
		if (!result) return

		const newItems = result.results ?? []
		allItems.value = [...allItems.value, ...newItems]

		if (result.page) {
			totalRowCount.value = result.page.totalRowCount
		}
		else if (newItems.length < pageSize) {
			totalRowCount.value = allItems.value.length
		}
	}

	function reset() {
		allItems.value = []
		totalRowCount.value = null
		offset.value = 0
		void loadMore()
	}

	function setOrderBy(field: string) {
		const asc = `${field} asc`
		const desc = `${field} desc`
		const existing = orderBy.value.find((entry) => entry === asc || entry === desc)

		if (!existing) {
			orderBy.value = [asc]
		}
		else if (existing === asc) {
			orderBy.value = [desc]
		}
		else {
			orderBy.value = []
		}

		reset()
	}

	void loadMore()

	return {
		items,
		totalCount,
		hasMore,
		status: asyncState.status,
		isLoading,
		error: asyncState.error,
		orderBy: orderBy as Ref<string[]>,
		loadMore,
		reset,
		setOrderBy,
	}
}
