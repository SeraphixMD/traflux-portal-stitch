<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useIntersectionObserver, watchDebounced } from '@vueuse/core'
import { useRouteQuery } from '@vueuse/router'
import { AsyncSection, useInfiniteList } from '@cubitec/nabu-core'
import {
	FormField,
	Input,
	SortableTableHead,
	Table,
	TableBody,
	TableCell,
	TableHeader,
	TableRow,
} from '@cubitec/nabu-ui'

import { fetchCustomers, type Customer } from '@/api/customers'
import { useSessionStore } from '@/stores/session'

const { t, n } = useI18n()
const router = useRouter()
const session = useSessionStore()

const search = useRouteQuery<string>('q', '', { mode: 'replace' })

const list = useInfiniteList<Customer>(
	(params) => fetchCustomers(params, { q: search.value || undefined }),
	{ pageSize: 50, orderBy: ['name asc'] },
)

const scrollSentinel = ref<HTMLElement | null>(null)
useIntersectionObserver(scrollSentinel, ([entry]) => {
	if (entry?.isIntersecting) void list.loadMore()
})

watchDebounced(search, () => {
	list.reset()
}, { debounce: 400 })

watch(() => session.activeContextId, () => {
	list.reset()
})

function openDetail(customer: Customer) {
	void router.push({ name: 'customer-detail', params: { customerId: customer.id } })
}
</script>

<template>
	<div class="flex h-full min-h-0 flex-col gap-4">
		<div class="flex flex-wrap items-end gap-4">
			<FormField :label="t('customers.filters.search')" v-slot="{ id }">
				<Input :id="id" v-model="search" :placeholder="t('customers.filters.searchPlaceholder')" class="w-64" />
			</FormField>
			<span v-if="list.totalCount.value !== null" class="mb-2 ml-auto text-sm text-muted-foreground tabular-nums">
				{{ n(list.totalCount.value) }} {{ t('customers.total') }}
			</span>
		</div>

		<AsyncSection
			class="flex min-h-0 flex-1 flex-col"
			:status="list.status.value"
			:empty-text="t('customers.empty')"
			@retry="list.reset"
		>
			<Table container-class="min-h-0 flex-1 rounded-md border bg-background">
				<TableHeader sticky>
					<TableRow>
						<SortableTableHead
							:label="t('customers.columns.name')"
							field="name"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
						<SortableTableHead
							:label="t('customers.columns.customerCode')"
							field="customerCode"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
					</TableRow>
				</TableHeader>
				<TableBody>
					<TableRow
						v-for="customer in list.items.value"
						:key="customer.id"
						class="cursor-pointer"
						data-testid="customer-row"
						@click="openDetail(customer)"
					>
						<TableCell>{{ customer.name }}</TableCell>
						<TableCell class="tabular-nums">{{ customer.customerCode }}</TableCell>
					</TableRow>
					<TableRow v-if="list.hasMore.value" ref="scrollSentinel">
						<TableCell colspan="2" class="text-center text-muted-foreground">
							{{ list.isLoading.value ? t('customers.loadingMore') : '' }}
						</TableCell>
					</TableRow>
				</TableBody>
			</Table>
		</AsyncSection>
	</div>
</template>
