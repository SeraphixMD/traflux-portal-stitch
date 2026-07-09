<script setup lang="ts">
import { Download } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useRouteQuery } from '@vueuse/router'
import { AsyncSection, useServerList, useToastStore } from '@cubitec/nabu-core'
import {
	Badge,
	Button,
	CheckboxField,
	DatePicker,
	FormField,
	Input,
	PaginationBar,
	SortableTableHead,
	StatusTag,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
	formatDate,
} from '@cubitec/nabu-ui'

import { fetchInvoices, type Invoice } from '@/api/invoices'
import { downloadInvoice } from '@/api/download'
import { useSessionStore } from '@/stores/session'

const DOWNLOADABLE_JOURNAL_CODES = ['77bda093f6b24a0db20a117fa3a5bcd5', '5be515c2994f48be998ef5188418b9a0']

const { t, n } = useI18n()
const router = useRouter()
const session = useSessionStore()
const toastStore = useToastStore()

const isCustomerContext = computed(() => session.activeContext?.componentName === 'customer')

// Filters live in the URL query so back/forward and reloads restore them.
const documentNumber = useRouteQuery<string>('number', '', { mode: 'replace' })
const documentDateFrom = useRouteQuery<string | null>('from', null, { mode: 'replace' })
const documentDateUntil = useRouteQuery<string | null>('until', null, { mode: 'replace' })
const dueDateFrom = useRouteQuery<string | null>('dueFrom', null, { mode: 'replace' })
const dueDateUntil = useRouteQuery<string | null>('dueUntil', null, { mode: 'replace' })
const overdueQuery = useRouteQuery<string | null>('overdue', null, { mode: 'replace' })
const offsetQuery = useRouteQuery<string | null>('offset', null, { mode: 'replace' })

const overdueOnly = computed({
	get: () => overdueQuery.value === '1',
	set: (value) => { overdueQuery.value = value ? '1' : null },
})

const list = useServerList<Invoice>((params) => fetchInvoices(params, {
	documentNumber: documentNumber.value ? Number(documentNumber.value) : undefined,
	documentDateFrom: documentDateFrom.value ?? undefined,
	documentDateUntil: documentDateUntil.value ?? undefined,
	dueDateFrom: dueDateFrom.value ?? undefined,
	dueDateUntil: dueDateUntil.value ?? undefined,
	overdue: overdueOnly.value || undefined,
}), { pageSize: 20, orderBy: ['documentDate desc'] })

const initialOffset = Number(offsetQuery.value ?? 0)
void (initialOffset > 0 ? list.goToOffset(initialOffset) : list.refresh())

watch(list.offset, (offset) => {
	offsetQuery.value = offset > 0 ? String(offset) : null
})

watch([documentNumber, documentDateFrom, documentDateUntil, dueDateFrom, dueDateUntil, overdueQuery], () => {
	void list.goToOffset(0)
})

watch(() => session.activeContextId, () => {
	void list.goToOffset(0)
})

function openDetail(invoice: Invoice) {
	void router.push({
		name: 'invoice-detail',
		params: { invoiceId: invoice.id },
		state: { invoice: JSON.parse(JSON.stringify(invoice)) },
	})
}

function canDownloadInvoice(invoice: Invoice) {
	return !!invoice.documentStoreId && DOWNLOADABLE_JOURNAL_CODES.includes(invoice.journalCode ?? '')
}

const downloadingId = ref<string | null>(null)

async function onDownload(invoice: Invoice) {
	downloadingId.value = invoice.id
	try {
		await downloadInvoice(session.activeContextId!, invoice.id, invoice.documentNumber)
		toastStore.push({ message: t('invoices.downloadStarted'), variant: 'success' })
	}
	catch (error) {
		toastStore.reportError(error)
	}
	finally {
		downloadingId.value = null
	}
}
</script>

<template>
	<div class="flex h-full min-h-0 flex-col gap-4">
		<div class="flex flex-wrap items-center gap-4">
			<FormField :label="t('invoices.filters.documentNumber')" v-slot="{ id }">
				<Input :id="id" v-model="documentNumber" type="number" class="w-40" />
			</FormField>
			<FormField :label="t('invoices.filters.dateFrom')">
				<DatePicker v-model="documentDateFrom" class="w-auto shrink-0" />
			</FormField>
			<FormField :label="t('invoices.filters.dateUntil')">
				<DatePicker v-model="documentDateUntil" class="w-auto shrink-0" />
			</FormField>
			<FormField :label="t('invoices.filters.dueDateFrom')">
				<DatePicker v-model="dueDateFrom" class="w-auto shrink-0" />
			</FormField>
			<FormField :label="t('invoices.filters.dueDateUntil')">
				<DatePicker v-model="dueDateUntil" class="w-auto shrink-0" />
			</FormField>
			<CheckboxField v-model="overdueOnly" :label="t('invoices.filters.overdueOnly')" class="self-end pb-2" />
		</div>

		<AsyncSection
			class="flex min-h-0 flex-1 flex-col gap-3"
			:status="list.status.value"
			:revalidating="list.isRevalidating.value"
			:empty-text="t('invoices.empty')"
			@retry="list.refresh"
		>
			<Table container-class="min-h-0 flex-1 rounded-md border bg-background">
				<TableHeader sticky>
					<TableRow>
						<SortableTableHead
							:label="t('invoices.columns.documentNumber')"
							field="documentNumber"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
						<SortableTableHead
							:label="t('invoices.columns.documentDate')"
							field="documentDate"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
						<SortableTableHead
							:label="t('invoices.columns.dueDate')"
							field="dueDate"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
						<SortableTableHead
							v-if="!isCustomerContext"
							:label="t('invoices.columns.customer')"
							field="customerName"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
						<TableHead v-if="!isCustomerContext">{{ t('invoices.columns.customerCode') }}</TableHead>
						<SortableTableHead
							:label="t('invoices.columns.amount')"
							field="amount"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
							class="text-right"
						/>
						<TableHead>{{ t('invoices.columns.status') }}</TableHead>
						<TableHead class="w-20" />
					</TableRow>
				</TableHeader>
				<TableBody>
					<TableRow
						v-for="invoice in list.items.value"
						:key="invoice.id"
						class="cursor-pointer"
						data-testid="invoice-row"
						@click="openDetail(invoice)"
					>
						<TableCell class="tabular-nums">
							{{ invoice.documentNumber }}
							<Badge v-if="invoice.journalCode === 'CN'" variant="outline" class="ml-1">
								{{ t('invoices.creditNote') }}
							</Badge>
						</TableCell>
						<TableCell class="tabular-nums">{{ formatDate(invoice.documentDate) }}</TableCell>
						<TableCell class="tabular-nums">{{ formatDate(invoice.dueDate) }}</TableCell>
						<TableCell v-if="!isCustomerContext">{{ invoice.customerName }}</TableCell>
						<TableCell v-if="!isCustomerContext" class="tabular-nums">{{ invoice.customerCode }}</TableCell>
						<TableCell class="text-right tabular-nums">{{ invoice.amount != null ? n(invoice.amount, 'localeCurrency') : '' }}</TableCell>
						<TableCell>
							<StatusTag v-if="invoice.overdue" :label="t('invoices.overdue')" variant="destructive" />
						</TableCell>
						<TableCell class="text-right">
							<Button
								v-if="canDownloadInvoice(invoice)"
								variant="ghost"
								size="icon-sm"
								:loading="downloadingId === invoice.id"
								:aria-label="t('invoices.download')"
								data-testid="invoice-download"
								@click.stop="onDownload(invoice)"
							>
								<Download class="size-4" />
							</Button>
							<span v-else-if="invoice.documentStoreId" class="text-xs text-muted-foreground">N/A</span>
						</TableCell>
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
