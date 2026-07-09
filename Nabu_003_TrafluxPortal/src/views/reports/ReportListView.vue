<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouteQuery } from '@vueuse/router'
import { Download, Plus, Trash2 } from '@lucide/vue'
import { AsyncCombobox, AsyncSection, masterdataFilterSource, useServerList, useToastStore } from '@cubitec/nabu-core'
import {
	Button,
	DatePicker,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	FormField,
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

import { createReport, deleteReport, fetchReports, type ReportRequest } from '@/api/reports'
import { downloadReport } from '@/api/download'
import { customerCodeSource } from '@/api/planning'
import { useSessionStore } from '@/stores/session'

const { t, te } = useI18n()
const session = useSessionStore()
const toastStore = useToastStore()

const isCustomerContext = computed(() => session.activeContext?.componentName === 'customer')

// Report type + request status are preloaded masterdata categories.
const reportTypeSource = masterdataFilterSource('reportType')
const statusSource = masterdataFilterSource('reportRequestStatus')
const customerSource = computed(() => (session.activeContextId ? customerCodeSource(session.activeContextId) : null))

// --- Filters (URL-synced so reloads / back-forward restore them) ---
const from = useRouteQuery<string | null>('from', null, { mode: 'replace' })
const until = useRouteQuery<string | null>('until', null, { mode: 'replace' })
const reportTypeId = useRouteQuery<string | null>('type', null, { mode: 'replace' })
const requestStatusId = useRouteQuery<string | null>('status', null, { mode: 'replace' })
const customerId = ref<string | null>(null)
const offsetQuery = useRouteQuery<string | null>('offset', null, { mode: 'replace' })

const list = useServerList<ReportRequest>((params) => fetchReports(params, {
	from: from.value ?? undefined,
	until: until.value ?? undefined,
	reportTypeId: reportTypeId.value ?? undefined,
	requestStatusId: requestStatusId.value ?? undefined,
	customerId: customerId.value ?? undefined,
}), { pageSize: 20, orderBy: ['created desc'] })

const initialOffset = Number(offsetQuery.value ?? 0)
void (initialOffset > 0 ? list.goToOffset(initialOffset) : list.refresh())

watch(list.offset, (offset) => {
	offsetQuery.value = offset > 0 ? String(offset) : null
})

watch([from, until, reportTypeId, requestStatusId, customerId], () => {
	void list.goToOffset(0)
})

watch(() => session.activeContextId, () => {
	customerId.value = null
	void list.goToOffset(0)
})

// --- Smart polling --------------------------------------------------
// The file is generated async (no push channel). Rather than the legacy blind
// 10s page refresh, we revalidate quietly ONLY while a request is still
// pending, pause when the tab is hidden, and stop on unmount.
const POLL_INTERVAL = 5000
let pollTimer: ReturnType<typeof setTimeout> | null = null

const hasPending = () => list.items.value.some((r) => r.requestStatus === 'pending')

function stopPoll() {
	if (pollTimer) {
		clearTimeout(pollTimer)
		pollTimer = null
	}
}

function schedulePoll() {
	stopPoll()
	if (!hasPending() || document.hidden) return
	pollTimer = setTimeout(async () => {
		await list.refresh()
		schedulePoll()
	}, POLL_INTERVAL)
}

watch(list.items, schedulePoll)

function onVisibility() {
	if (document.hidden) stopPoll()
	else schedulePoll()
}
document.addEventListener('visibilitychange', onVisibility)
onUnmounted(() => {
	stopPoll()
	document.removeEventListener('visibilitychange', onVisibility)
})

// --- Display helpers ------------------------------------------------
function typeLabel(name?: string): string {
	if (!name) return ''
	return te(`reports.types.${name}`) ? t(`reports.types.${name}`) : name
}

function statusLabel(name: string): string {
	return te(`reports.status.${name}`) ? t(`reports.status.${name}`) : name
}

function statusVariant(name: string): 'default' | 'secondary' | 'outline' | 'destructive' {
	if (name === 'ready') return 'default'
	if (name === 'pending') return 'secondary'
	if (name === 'error' || name === 'failed') return 'destructive'
	return 'outline'
}

function customerLabel(report: ReportRequest): string {
	const names = report.customerNames?.length ? report.customerNames : report.customerCodes
	return names?.length ? names.join(', ') : '—'
}

// --- Create dialog --------------------------------------------------
const createOpen = ref(false)
const createBusy = ref(false)
const form = ref<{ customerId: string[]; started: string | null; stopped: string | null; reportTypeId: string | null }>({
	customerId: [],
	started: null,
	stopped: null,
	reportTypeId: null,
})

// A report must always be scoped: a customer context auto-scopes to itself; the
// traflux (project) and customer-group contexts require an explicit customer
// pick. Unscoped generation scans every customer and takes the server down, so
// it is blocked here (and server-side).
const createValid = computed(() =>
	!!form.value.started
	&& !!form.value.stopped
	&& !!form.value.reportTypeId
	&& (isCustomerContext.value || form.value.customerId.length > 0),
)

function openCreate() {
	form.value = { customerId: [], started: null, stopped: null, reportTypeId: null }
	createOpen.value = true
}

// AsyncCombobox renders its dropdown in a body-level popover, outside the dialog
// DOM. Keep the (non-modal) create dialog open when the interaction targets that
// popover, so option clicks select instead of dismissing the form.
function guardPopoverDismiss(event: Event) {
	const original = (event as CustomEvent).detail?.originalEvent as Event | undefined
	const target = (original?.target ?? event.target) as HTMLElement | null
	if (target?.closest('.bg-popover')) {
		event.preventDefault()
	}
}

async function submitCreate() {
	if (!createValid.value) return
	createBusy.value = true
	try {
		await createReport({
			started: `${form.value.started}T00:00:00`,
			stopped: `${form.value.stopped}T23:59:59`,
			reportTypeId: form.value.reportTypeId!,
			customerId: isCustomerContext.value ? [session.activeContextId!] : form.value.customerId,
		})
		toastStore.push({ message: t('reports.create.success'), variant: 'success' })
		createOpen.value = false
		await list.goToOffset(0)
		schedulePoll()
	}
	catch (error) {
		toastStore.reportError(error)
	}
	finally {
		createBusy.value = false
	}
}

// --- Delete dialog --------------------------------------------------
const deleteTarget = ref<ReportRequest | null>(null)
const deleteBusy = ref(false)

async function confirmDelete() {
	if (!deleteTarget.value) return
	deleteBusy.value = true
	try {
		await deleteReport(deleteTarget.value.id)
		toastStore.push({ message: t('reports.delete.success'), variant: 'success' })
		deleteTarget.value = null
		await list.refresh()
	}
	catch (error) {
		toastStore.reportError(error)
	}
	finally {
		deleteBusy.value = false
	}
}

// --- Download -------------------------------------------------------
const downloadingId = ref<string | null>(null)

async function onDownload(report: ReportRequest) {
	downloadingId.value = report.id
	try {
		await downloadReport(session.activeContextId!, report.id)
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
		<div class="flex flex-wrap items-end gap-4">
			<FormField :label="t('reports.filters.from')">
				<DatePicker v-model="from" class="w-auto shrink-0" />
			</FormField>
			<FormField :label="t('reports.filters.until')">
				<DatePicker v-model="until" class="w-auto shrink-0" />
			</FormField>
			<FormField :label="t('reports.filters.type')">
				<div class="w-[200px]">
					<AsyncCombobox v-model="reportTypeId" :source="reportTypeSource" :placeholder="t('reports.filters.allTypes')" />
				</div>
			</FormField>
			<FormField :label="t('reports.filters.status')">
				<div class="w-[180px]">
					<AsyncCombobox v-model="requestStatusId" :source="statusSource" :placeholder="t('reports.filters.allStatuses')" />
				</div>
			</FormField>
			<FormField v-if="!isCustomerContext && customerSource" :label="t('reports.filters.customer')">
				<div class="w-[220px]">
					<AsyncCombobox v-model="customerId" :source="customerSource" :placeholder="t('reports.filters.allCustomers')" />
				</div>
			</FormField>
		</div>

		<Teleport defer to="#page-header-actions">
			<Button size="sm" data-testid="create-report" @click="openCreate">
				<Plus class="size-4" />
				{{ t('reports.actions.create') }}
			</Button>
		</Teleport>

		<AsyncSection
			class="flex min-h-0 flex-1 flex-col gap-3"
			:status="list.status.value"
			:revalidating="list.isRevalidating.value"
			:empty-text="t('reports.empty')"
			@retry="list.refresh"
		>
			<Table container-class="min-h-0 flex-1 rounded-md border bg-background">
				<TableHeader sticky>
					<TableRow>
						<SortableTableHead
							:label="t('reports.columns.created')"
							field="created"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
						<TableHead v-if="!isCustomerContext">{{ t('reports.columns.customers') }}</TableHead>
						<TableHead>{{ t('reports.columns.from') }}</TableHead>
						<TableHead>{{ t('reports.columns.until') }}</TableHead>
						<TableHead>{{ t('reports.columns.type') }}</TableHead>
						<TableHead>{{ t('reports.columns.status') }}</TableHead>
						<TableHead class="w-20" />
					</TableRow>
				</TableHeader>
				<TableBody>
					<TableRow v-for="report in list.items.value" :key="report.id" data-testid="report-row">
						<TableCell class="tabular-nums">{{ formatDate(report.created) }}</TableCell>
						<TableCell v-if="!isCustomerContext">{{ customerLabel(report) }}</TableCell>
						<TableCell class="tabular-nums">{{ report.started ? formatDate(report.started) : '—' }}</TableCell>
						<TableCell class="tabular-nums">{{ report.stopped ? formatDate(report.stopped) : '—' }}</TableCell>
						<TableCell>{{ typeLabel(report.reportType) }}</TableCell>
						<TableCell>
							<StatusTag :label="statusLabel(report.requestStatus)" :variant="statusVariant(report.requestStatus)" />
						</TableCell>
						<TableCell class="text-right">
							<Button
								v-if="report.requestStatus === 'ready'"
								variant="ghost"
								size="icon-sm"
								:loading="downloadingId === report.id"
								:aria-label="t('reports.actions.download')"
								data-testid="report-download"
								@click="onDownload(report)"
							>
								<Download class="size-4" />
							</Button>
							<Button
								variant="ghost"
								size="icon-sm"
								:aria-label="t('reports.actions.delete')"
								data-testid="report-delete"
								@click="deleteTarget = report"
							>
								<Trash2 class="size-4" />
							</Button>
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

		<!-- Create report dialog -->
		<Dialog v-model:open="createOpen" :modal="false">
			<DialogContent
				@interact-outside="guardPopoverDismiss"
				@focus-outside="guardPopoverDismiss"
				@pointer-down-outside="guardPopoverDismiss"
			>
				<DialogHeader>
					<DialogTitle>{{ t('reports.create.title') }}</DialogTitle>
					<DialogDescription>{{ t('reports.create.description') }}</DialogDescription>
				</DialogHeader>
				<div class="flex flex-col gap-4">
					<FormField v-if="!isCustomerContext && customerSource" :label="t('reports.create.customer')">
						<AsyncCombobox
							v-model="form.customerId"
							:source="customerSource"
							multiple
							:placeholder="t('reports.create.customerPlaceholder')"
						/>
						<p v-if="form.customerId.length === 0" class="mt-1 text-xs text-muted-foreground">
							{{ t('reports.create.customerRequired') }}
						</p>
					</FormField>
					<div class="flex gap-4">
						<FormField :label="t('reports.create.started')" class="flex-1">
							<DatePicker v-model="form.started" />
						</FormField>
						<FormField :label="t('reports.create.stopped')" class="flex-1">
							<DatePicker v-model="form.stopped" />
						</FormField>
					</div>
					<FormField :label="t('reports.create.reportType')">
						<AsyncCombobox
							v-model="form.reportTypeId"
							:source="reportTypeSource"
							:placeholder="t('reports.create.reportTypePlaceholder')"
						/>
					</FormField>
				</div>
				<DialogFooter>
					<DialogClose as-child>
						<Button variant="outline">{{ t('reports.create.cancel') }}</Button>
					</DialogClose>
					<Button :loading="createBusy" :disabled="!createValid" data-testid="create-submit" @click="submitCreate">
						{{ t('reports.create.submit') }}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>

		<!-- Delete confirmation dialog -->
		<Dialog :open="!!deleteTarget" @update:open="(v) => { if (!v) deleteTarget = null }">
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{{ t('reports.delete.title') }}</DialogTitle>
					<DialogDescription>{{ t('reports.delete.confirm') }}</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<Button variant="outline" @click="deleteTarget = null">{{ t('reports.delete.cancel') }}</Button>
					<Button variant="destructive" :loading="deleteBusy" data-testid="delete-confirm" @click="confirmDelete">
						{{ t('reports.delete.submit') }}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	</div>
</template>
