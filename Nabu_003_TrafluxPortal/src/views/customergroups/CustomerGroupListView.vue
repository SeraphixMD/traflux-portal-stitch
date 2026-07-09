<script setup lang="ts">
import { watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { watchDebounced } from '@vueuse/core'
import { useRouteQuery } from '@vueuse/router'
import { AsyncSection, useServerList } from '@cubitec/nabu-core'
import {
	FormField,
	Input,
	PaginationBar,
	SortableTableHead,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@cubitec/nabu-ui'

import { fetchCustomerGroups, type CustomerGroup } from '@/api/customerGroups'
import { useSessionStore } from '@/stores/session'

const { t } = useI18n()
const router = useRouter()
const session = useSessionStore()

// Filters live in the URL query so back/forward and reloads restore them.
const search = useRouteQuery<string>('q', '', { mode: 'replace' })
const offsetQuery = useRouteQuery<string | null>('offset', null, { mode: 'replace' })

const list = useServerList<CustomerGroup>((params) => fetchCustomerGroups(params, {
	q: search.value || undefined,
}), { pageSize: 20, orderBy: ['customerGroupCode asc'] })

const initialOffset = Number(offsetQuery.value ?? 0)
void (initialOffset > 0 ? list.goToOffset(initialOffset) : list.refresh())

watch(list.offset, (offset) => {
	offsetQuery.value = offset > 0 ? String(offset) : null
})

// debounced: free-text typing must not fire a query per keystroke
watchDebounced(search, () => {
	void list.goToOffset(0)
}, { debounce: 400 })

watch(() => session.activeContextId, () => {
	void list.goToOffset(0)
})

function openDetail(group: CustomerGroup) {
	void router.push({ name: 'customer-group-detail', params: { customerGroupId: group.id } })
}
</script>

<template>
	<div class="flex h-full min-h-0 flex-col gap-4">
		<div class="flex flex-wrap items-center gap-4">
			<!-- the backend only matches the group code (customerGroupCode ilike) -->
			<FormField :label="t('customerGroups.filters.code')" v-slot="{ id }">
				<Input :id="id" v-model="search" class="w-64" />
			</FormField>
		</div>

		<AsyncSection
			class="flex min-h-0 flex-1 flex-col gap-3"
			:status="list.status.value"
			:revalidating="list.isRevalidating.value"
			:empty-text="t('customerGroups.empty')"
			@retry="list.refresh"
		>
			<Table container-class="min-h-0 flex-1 rounded-md border bg-background">
				<TableHeader sticky>
					<TableRow>
						<TableHead>{{ t('customerGroups.columns.name') }}</TableHead>
						<SortableTableHead
							:label="t('customerGroups.columns.code')"
							field="customerGroupCode"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
					</TableRow>
				</TableHeader>
				<TableBody>
					<TableRow
						v-for="group in list.items.value"
						:key="group.id"
						class="cursor-pointer"
						data-testid="customer-group-row"
						@click="openDetail(group)"
					>
						<TableCell>{{ group.name }}</TableCell>
						<TableCell class="tabular-nums">{{ group.customerGroupCode }}</TableCell>
					</TableRow>
				</TableBody>
			</Table>

			<PaginationBar
				class="shrink-0"
				:has-previous="list.hasPrevious.value"
				:has-next="list.hasNext.value"
				:current="list.page.value?.current"
				:total="list.page.value?.total"
				:loading="list.isRevalidating.value"
				@previous="list.previous"
				@next="list.next"
			/>
		</AsyncSection>
	</div>
</template>
