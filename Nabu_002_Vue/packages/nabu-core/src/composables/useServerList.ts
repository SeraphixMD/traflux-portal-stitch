import type { be_nabu_eai_repository_api_Page } from '@/client'
import { useAsync } from '@/composables/useAsync'
import { computed, ref, type ComputedRef, type Ref } from 'vue'

export type ServerListFetcher<TItem> = (params: {
	limit: number
	offset: number
	orderBy: string[]
	q: string
}) => Promise<{ results?: TItem[]; page?: be_nabu_eai_repository_api_Page }>

export function useServerList<TItem>(
	fetcher: ServerListFetcher<TItem>,
	options?: {
		pageSize?: number
		debounceMs?: number
		/** Initial sort, e.g. `['name asc']` — same format `setOrderBy` cycles through. */
		orderBy?: string[]
	},
) {
	const q = ref('')
	const orderBy = ref<string[]>(options?.orderBy ?? [])
	const offset = ref(0)
	const pageSize = ref(options?.pageSize ?? 10)
	const debounceMs = options?.debounceMs ?? 400
	let debounceTimer: ReturnType<typeof setTimeout> | undefined

	const asyncState = useAsync(() => {
		return fetcher({
			limit: pageSize.value,
			offset: offset.value,
			orderBy: orderBy.value,
			q: q.value,
		})
	})

	const items: ComputedRef<TItem[]> = computed(() => {
		return asyncState.data.value?.results ?? []
	})

	const page: ComputedRef<be_nabu_eai_repository_api_Page | null> = computed(() => {
		return asyncState.data.value?.page ?? null
	})

	const hasNext: ComputedRef<boolean> = computed(() => {
		const pageMeta = page.value
		if (!pageMeta) {
			return false
		}

		if (pageMeta.total > 0 && pageMeta.current > 0) {
			return pageMeta.current < pageMeta.total
		}

		const size = pageMeta.pageSize > 0 ? pageMeta.pageSize : pageSize.value
		return pageMeta.rowOffset + size < pageMeta.totalRowCount
	})

	const hasPrevious: ComputedRef<boolean> = computed(() => {
		const pageMeta = page.value
		if (!pageMeta) {
			return false
		}

		if (pageMeta.current > 1) {
			return true
		}

		return pageMeta.rowOffset > 0
	})

	function refresh() {
		return asyncState.execute()
	}

	function goToOffset(nextOffset: number) {
		offset.value = Math.max(0, nextOffset)
		return refresh()
	}

	function next() {
		const pageMeta = page.value
		if (pageMeta && pageMeta.pageSize > 0) {
			return goToOffset(pageMeta.rowOffset + pageMeta.pageSize)
		}

		return goToOffset(offset.value + pageSize.value)
	}

	function previous() {
		const pageMeta = page.value
		if (pageMeta && pageMeta.pageSize > 0) {
			return goToOffset(Math.max(0, pageMeta.rowOffset - pageMeta.pageSize))
		}

		return goToOffset(Math.max(0, offset.value - pageSize.value))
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

		offset.value = 0
		return refresh()
	}

	function setQuery(value: string) {
		q.value = value
		offset.value = 0

		if (debounceTimer !== undefined) {
			clearTimeout(debounceTimer)
		}

		debounceTimer = setTimeout(() => {
			debounceTimer = undefined
			void refresh()
		}, debounceMs)
	}

	return {
		items,
		page,
		status: asyncState.status,
		isLoading: asyncState.isLoading,
		isRevalidating: asyncState.isRevalidating,
		error: asyncState.error,
		isEmpty: asyncState.isEmpty,
		q: q as Ref<string>,
		orderBy: orderBy as Ref<string[]>,
		offset: offset as Ref<number>,
		hasNext,
		hasPrevious,
		setQuery,
		setOrderBy,
		goToOffset,
		next,
		previous,
		refresh,
	}
}
