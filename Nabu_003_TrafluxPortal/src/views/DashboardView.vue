<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useIntersectionObserver } from '@vueuse/core'
import { Trash2, CalendarOff, Download } from '@lucide/vue'
import { AsyncCombobox, AsyncSection, useAsync, useInfiniteList, useMasterdataStore, useToastStore } from '@cubitec/nabu-core'
import {
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	CheckboxField,
	DateRangePicker,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	DatePicker,
	StatusTag,
	TableRow,
	formatDate,
} from '@cubitec/nabu-ui'
import {
	VisXYContainer,
	VisArea,
	VisStackedBar,
	VisAxis,
	VisTooltip,
	VisCrosshair,
	VisBulletLegend,
} from '@unovis/vue'

import {
	fetchWasteMetrics,
	fetchWasteDistribution,
	fetchContainers,
	branchSource,
	fetchInvoices,
	fetchInvoiceSummary,
	fetchOverdueCount,
	submitEmptying,
	submitVacation,
	type WasteMetric,
	type WasteDistribution,
	type Container,
	type DashboardInvoice,
} from '@/api/dashboard'
import { downloadInvoice } from '@/api/download'
import { useSessionStore } from '@/stores/session'

const { t, n } = useI18n()
const session = useSessionStore()
const toastStore = useToastStore()

// Containers + waste metrics are customer-scoped; on the main traflux (project)
// context they'd be unscoped (and huge), so only show/fetch them off the project.
const isMainTrafluxContext = computed(() => session.activeContext?.componentName === 'project')

// ── Waste metrics date range ──────────────────────────────────────
const now = new Date()
const yearAgo = new Date(now)
yearAgo.setFullYear(yearAgo.getFullYear() - 1)
const wasteStartDate = ref(`${yearAgo.getFullYear()}-${String(yearAgo.getMonth() + 1).padStart(2, '0')}-01`)
const wasteEndDate = ref(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`)

const wasteMetrics = useAsync(
	() => isMainTrafluxContext.value ? Promise.resolve([] as WasteMetric[]) : fetchWasteMetrics(wasteStartDate.value, wasteEndDate.value),
	{ immediate: true },
)
const wasteDistribution = useAsync(
	() => isMainTrafluxContext.value ? Promise.resolve([] as WasteDistribution[]) : fetchWasteDistribution(wasteStartDate.value, wasteEndDate.value),
	{ immediate: true },
)

watch([wasteStartDate, wasteEndDate], () => {
	void wasteMetrics.execute()
	void wasteDistribution.execute()
})

// ── Invoices (infinite scroll) ─────────────────────────────────────
const invoiceList = useInfiniteList<DashboardInvoice>(
	(params) => fetchInvoices(params),
	{ pageSize: 20 },
)

const invoiceOverdueCount = ref<number | null>(null)
const invoiceOutstandingAmount = ref<number | null>(null)
const invoiceOverdueAmount = ref<number | null>(null)

function loadInvoiceSummary() {
	void fetchOverdueCount().then((count) => { invoiceOverdueCount.value = count })
	void fetchInvoiceSummary().then((summary) => {
		if (summary) {
			invoiceOutstandingAmount.value = summary.total
			invoiceOverdueAmount.value = summary.totalOverdue
		}
	})
}

function resetInvoices() {
	invoiceOverdueCount.value = null
	invoiceOutstandingAmount.value = null
	invoiceOverdueAmount.value = null
	invoiceList.reset()
	loadInvoiceSummary()
}

loadInvoiceSummary()

const invoiceScrollSentinel = ref<HTMLElement | null>(null)
useIntersectionObserver(invoiceScrollSentinel, ([entry]) => {
	if (entry?.isIntersecting) void invoiceList.loadMore()
})

// ── Container branch filter ───────────────────────────────────────
const selectedBranchId = ref<string | null>(null)
const branchSrc = computed(() =>
	session.activeContextId && !isMainTrafluxContext.value
		? branchSource(session.activeContextId)
		: null,
)

watch(selectedBranchId, () => {
	containerList.reset()
})

// ── Containers (infinite scroll) ───────────────────────────────────
const containerList = useInfiniteList<Container>(
	(params) => isMainTrafluxContext.value
		? Promise.resolve({ results: [] as Container[] })
		: fetchContainers(params, selectedBranchId.value ?? undefined),
	{ pageSize: 50 },
)

const containerScrollSentinel = ref<HTMLElement | null>(null)
useIntersectionObserver(containerScrollSentinel, ([entry]) => {
	if (entry?.isIntersecting) void containerList.loadMore()
})

// ── Transport type name resolution (via nabu SDK masterdata store) ──
const masterdataStore = useMasterdataStore()

watch(() => wasteDistribution.data.value, async () => {
	const distribution = wasteDistribution.data.value
	if (!distribution?.length) return
	await masterdataStore.resolve(distribution.map((d) => d.transportTypeId))
})

function transportTypeName(id: string) {
	return masterdataStore.label(id) || id
}

// ── Context switch ─────────────────────────────────────────────────
watch(() => session.activeContextId, () => {
	void wasteMetrics.execute()
	void wasteDistribution.execute()
	selectedBranchId.value = null
	containerList.reset()
	resetInvoices()
})


// ── Waste metrics chart ────────────────────────────────────────────
const wasteX = (_d: WasteMetric, i: number) => i
const wasteWeightY = (d: WasteMetric) => d.totalWeight
const wasteTickFormat = (i: number) => {
	const data = wasteMetrics.data.value
	if (!data || !data[i]) return ''
	return formatMonth(data[i].monthPeriod)
}
const wasteColor = 'hsl(var(--chart-1))'

function formatMonth(raw: string) {
	const date = new Date(raw)
	if (isNaN(date.getTime())) return raw
	return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short' })
}

function formatWeight(value: number) {
	return `${n(value, { maximumFractionDigits: 1 })} kg`
}

const wasteCrosshairTemplate = (d: WasteMetric) => {
	return `<div style="padding:4px 8px; font-size:13px;">
		<div><strong>${formatMonth(d.monthPeriod)}</strong></div>
		<div>${t('dashboard.charts.weight')}: ${formatWeight(d.totalWeight)}</div>
		<div>${t('dashboard.charts.missions')}: ${n(d.missionCount)}</div>
	</div>`
}

// ── Waste distribution donut ───────────────────────────────────────
const chartPalette = [
	'hsl(var(--chart-1))',
	'hsl(var(--chart-2))',
	'hsl(var(--chart-3))',
	'hsl(var(--chart-4))',
	'hsl(var(--chart-5))',
]
const distributionColor = (_d: WasteDistribution, i: number) => chartPalette[i % chartPalette.length]
const distributionLegendItems = computed(() =>
	(wasteDistribution.data.value ?? []).map((d, i) => ({
		name: `${transportTypeName(d.transportTypeId)} (${formatWeight(d.totalWeight)})`,
		color: distributionColor(d, i),
	})),
)

const distributionBarData = computed(() => {
	const data = wasteDistribution.data.value
	if (!data?.length) return []
	const row: Record<string, number> = { x: 0 }
	data.forEach((d, i) => { row[`y${i}`] = d.totalWeight })
	return [row]
})
const distributionBarY = computed(() =>
	(wasteDistribution.data.value ?? []).map((_d, i) => (row: Record<string, number>) => row[`y${i}`] ?? 0),
)

// ── Container actions ──────────────────────────────────────────────
const emptyingDialog = ref(false)
const vacationDialog = ref(false)
const actionContainer = ref<Container | null>(null)
const actionBulk = ref(false)
const actionSubmitting = ref(false)
const vacationFrom = ref<string | null>(null)
const vacationTo = ref<string | null>(null)

const todayIso = computed(() => {
	const d = new Date()
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})

function openEmptying(c: Container) {
	actionContainer.value = c
	actionBulk.value = false
	emptyingDialog.value = true
}

function openVacation(c: Container) {
	actionContainer.value = c
	actionBulk.value = false
	vacationFrom.value = null
	vacationTo.value = null
	vacationDialog.value = true
}

async function onSubmitEmptying() {
	if (!actionContainer.value) return
	actionSubmitting.value = true
	try {
		await submitEmptying(actionContainer.value.reportId, actionBulk.value)
		toastStore.push({ message: t('dashboard.containers.actions.emptyingSuccess'), variant: 'success' })
		emptyingDialog.value = false
	}
	catch (error) {
		toastStore.reportError(error)
	}
	finally {
		actionSubmitting.value = false
	}
}

async function onSubmitVacation() {
	if (!actionContainer.value || !vacationFrom.value || !vacationTo.value) return
	actionSubmitting.value = true
	try {
		await submitVacation(
			actionContainer.value.reportId,
			new Date(vacationFrom.value).getTime(),
			new Date(vacationTo.value).getTime(),
			actionBulk.value,
		)
		toastStore.push({ message: t('dashboard.containers.actions.vacationSuccess'), variant: 'success' })
		vacationDialog.value = false
	}
	catch (error) {
		toastStore.reportError(error)
	}
	finally {
		actionSubmitting.value = false
	}
}

// ── Invoice download ───────────────────────────────────────────────
const DOWNLOADABLE_JOURNAL_CODES = ['77bda093f6b24a0db20a117fa3a5bcd5', '5be515c2994f48be998ef5188418b9a0']

function canDownloadInvoice(inv: DashboardInvoice) {
	return !!inv.documentStoreId && DOWNLOADABLE_JOURNAL_CODES.includes(inv.journalCode ?? '')
}

const downloadingId = ref<string | null>(null)

async function onDownloadInvoice(inv: DashboardInvoice) {
	downloadingId.value = inv.id
	try {
		await downloadInvoice(session.activeContextId!, inv.id, inv.documentNumber)
	}
	catch (error) {
		toastStore.reportError(error)
	}
	finally {
		downloadingId.value = null
	}
}

// ── Static documents ───────────────────────────────────────────────
const documents = [
	{ name: 'Vlarema 9', url: '/api/otr/web/application/resources/documents/dashboard/Vlarema 9.pdf' },
	{ name: 'Sorteerwijzer keukenafval en etensresten', url: '/api/otr/web/application/resources/documents/dashboard/Sorteerwijzer keukenafval en etensresten.pdf' },
	{ name: 'Sorteerwijzer glas', url: '/api/otr/web/application/resources/documents/dashboard/Sorteerwijzer glas.pdf' },
	{ name: 'Sorteerwijzer PMD', url: '/api/otr/web/application/resources/documents/dashboard/Sorteerwijzer PMD.pdf' },
	{ name: 'Sorteerwijzer papier-karton', url: '/api/otr/web/application/resources/documents/dashboard/Sorteerwijzer papier-karton.pdf' },
	{ name: 'Sorteerwijzer algemeen overzicht', url: '/api/otr/web/application/resources/documents/dashboard/Sorteerwijzer algemeen overzicht.pdf' },
	{ name: 'Algemene voorwaarden', url: '/api/otr/web/application/resources/documents/dashboard/Algemene voorwaarden.pdf' },
	{ name: 'Beleidsverklaring', url: '/api/otr/web/application/resources/documents/dashboard/Beleidsverklaring.pdf' },
	{ name: 'Bestelformulier 300L zakken', url: '/api/otr/web/application/resources/documents/dashboard/Bestelformulier 300L zakken.pdf' },
	{ name: 'Bestelformulier Medisch afval', url: '/api/otr/web/application/resources/documents/dashboard/Bestelformulier Medisch afval.pdf' },
	{ name: 'Bestelformulier PMD en transparante zakken', url: '/api/otr/web/application/resources/documents/dashboard/Bestelformulier PMD en transparante zakken.pdf' },
	{ name: 'Bon de Commande - PMC et Déchets médicaux', url: '/api/otr/web/application/resources/documents/dashboard/Bon de Commande - PMC et Déchets médicaux.pdf' },
]

</script>

<template>
	<div class="flex h-full min-h-0 flex-col">
		<!-- Main panels: 2x2 grid off the project context, 2 cards on it -->
		<div
			class="grid min-h-0 flex-1 gap-4 overflow-auto lg:grid-cols-2"
			:class="!isMainTrafluxContext && 'lg:grid-rows-[1fr_1fr]'"
		>
			<!-- Top-left: Containers (not on the main traflux context) -->
			<Card v-if="!isMainTrafluxContext" class="flex min-h-0 flex-col">
				<CardHeader class="flex flex-row items-center justify-between gap-2">
					<CardTitle>{{ t('dashboard.containers.title') }}</CardTitle>
					<div class="flex items-center gap-2">
						<div v-if="branchSrc" class="w-[200px]">
							<AsyncCombobox
								v-model="selectedBranchId"
								:source="branchSrc"
								:placeholder="t('dashboard.containers.branchFilter')"
							/>
						</div>
						<Button v-if="selectedBranchId" variant="ghost" size="icon-sm" @click="selectedBranchId = null">
							<span class="sr-only">{{ t('dashboard.containers.clearFilter') }}</span>
							&times;
						</Button>
						<span v-if="containerList.totalCount.value !== null" class="text-sm text-muted-foreground tabular-nums">
							{{ n(containerList.totalCount.value) }} {{ t('dashboard.containers.total') }}
						</span>
					</div>
				</CardHeader>
				<CardContent class="flex min-h-0 flex-1 flex-col">
					<AsyncSection
						class="flex min-h-0 flex-1 flex-col"
						:status="containerList.status.value"
						:empty-text="t('dashboard.containers.empty')"
						@retry="containerList.reset"
					>
						<Table container-class="min-h-0 flex-1 rounded-md border bg-background">
							<TableHeader sticky>
								<TableRow>
									<TableHead>{{ t('dashboard.containers.columns.container') }}</TableHead>
									<TableHead>{{ t('dashboard.containers.columns.transportType') }}</TableHead>
									<TableHead>{{ t('dashboard.containers.columns.frequency') }}</TableHead>
									<TableHead />
								</TableRow>
							</TableHeader>
							<TableBody>
								<TableRow v-for="c in containerList.items.value" :key="c.id">
									<TableCell>{{ c.container ?? '—' }}</TableCell>
									<TableCell>{{ c.containerTransportTypeName }}</TableCell>
									<TableCell>{{ c.reportFrequency }}</TableCell>
									<TableCell class="text-right">
										<Button
											v-if="c.frequencyType === 'afroep'"
											variant="ghost"
											size="icon-sm"
											:aria-label="t('dashboard.containers.actions.emptying')"
											@click="openEmptying(c)"
										>
											<Trash2 class="size-4" />
										</Button>
										<Button
											v-if="c.frequencyType !== 'afroep'"
											variant="ghost"
											size="icon-sm"
											:aria-label="t('dashboard.containers.actions.vacation')"
											@click="openVacation(c)"
										>
											<CalendarOff class="size-4" />
										</Button>
									</TableCell>
								</TableRow>
								<TableRow v-if="containerList.hasMore.value" ref="containerScrollSentinel">
									<TableCell colspan="4" class="text-center text-muted-foreground">
										{{ containerList.isLoading.value ? t('dashboard.containers.loadingMore') : '' }}
									</TableCell>
								</TableRow>
							</TableBody>
						</Table>
					</AsyncSection>
				</CardContent>
			</Card>

			<!-- Invoices overview (always) -->
			<Card class="flex min-h-0 flex-col">
				<CardHeader>
					<CardTitle>{{ t('dashboard.cards.invoiceSummary') }}</CardTitle>
					<div v-if="invoiceOutstandingAmount !== null || invoiceOverdueAmount !== null" class="flex flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums">
						<span v-if="invoiceOutstandingAmount !== null" class="text-muted-foreground">
							{{ t('dashboard.cards.outstandingAmount') }}: {{ n(invoiceOutstandingAmount, { style: 'currency', currency: 'EUR' }) }}
						</span>
						<span v-if="invoiceOverdueAmount !== null && invoiceOverdueAmount > 0" class="text-destructive">
							{{ t('dashboard.cards.overdueAmount') }}: {{ n(invoiceOverdueAmount, { style: 'currency', currency: 'EUR' }) }}
						</span>
					</div>
				</CardHeader>
				<CardContent class="flex min-h-0 flex-1 flex-col">
					<AsyncSection
						class="flex min-h-0 flex-1 flex-col"
						:status="invoiceList.status.value"
						:empty-text="t('dashboard.cards.noInvoices')"
						@retry="resetInvoices"
					>
						<Table container-class="min-h-0 flex-1 rounded-md border bg-background">
							<TableHeader sticky>
								<TableRow>
									<TableHead>{{ t('invoices.columns.documentNumber') }}</TableHead>
									<TableHead class="text-right">{{ t('invoices.columns.amount') }}</TableHead>
									<TableHead>{{ t('invoices.columns.dueDate') }}</TableHead>
									<TableHead />
								</TableRow>
							</TableHeader>
							<TableBody>
								<TableRow v-for="inv in invoiceList.items.value" :key="inv.id">
									<TableCell>{{ inv.documentNumber ?? '—' }}</TableCell>
									<TableCell class="text-right tabular-nums">
										{{ inv.amount != null ? n(inv.amount, { style: 'currency', currency: 'EUR' }) : '—' }}
									</TableCell>
									<TableCell>
										<span>{{ formatDate(inv.dueDate) }}</span>
										<StatusTag v-if="inv.overdue" variant="destructive" class="ml-2">{{ t('invoices.overdue') }}</StatusTag>
									</TableCell>
									<TableCell class="text-right">
										<Button
											v-if="canDownloadInvoice(inv)"
											variant="ghost"
											size="icon-sm"
											:loading="downloadingId === inv.id"
											:aria-label="t('invoices.download')"
											@click="onDownloadInvoice(inv)"
										>
											<Download class="size-4" />
										</Button>
										<span v-else class="text-sm text-muted-foreground">N/A</span>
									</TableCell>
								</TableRow>
								<TableRow v-if="invoiceList.hasMore.value" ref="invoiceScrollSentinel">
									<TableCell colspan="4" class="text-center text-muted-foreground">
										{{ invoiceList.isLoading.value ? t('dashboard.containers.loadingMore') : '' }}
									</TableCell>
								</TableRow>
							</TableBody>
						</Table>
					</AsyncSection>
				</CardContent>
			</Card>

			<!-- Bottom-left: Waste metrics (not on the main traflux context) -->
			<Card v-if="!isMainTrafluxContext" class="flex min-h-0 flex-col">
				<CardHeader class="flex flex-row flex-wrap items-center justify-between gap-2">
					<CardTitle>{{ t('dashboard.charts.wasteMetrics') }}</CardTitle>
					<div class="flex items-center gap-2">
						<DatePicker v-model="wasteStartDate" class="h-8 w-auto shrink-0 text-sm" :placeholder="t('dashboard.charts.startDate')" />
						<span class="text-muted-foreground">–</span>
						<DatePicker v-model="wasteEndDate" class="h-8 w-auto shrink-0 text-sm" :placeholder="t('dashboard.charts.endDate')" />
					</div>
				</CardHeader>
				<CardContent class="flex min-h-0 flex-1 flex-col gap-4">
					<AsyncSection
						class="flex min-h-0 flex-1 flex-col"
						:status="wasteMetrics.status.value"
						:empty-text="t('dashboard.charts.noData')"
						@retry="() => wasteMetrics.execute()"
					>
						<VisXYContainer :data="wasteMetrics.data.value" class="min-h-40 flex-1">
							<VisArea :x="wasteX" :y="[wasteWeightY]" :color="() => wasteColor" :opacity="0.6" :line="true" :minHeight="1" curveType="linear" />
							<VisAxis type="x" :tickFormat="wasteTickFormat" :gridLine="false" />
							<VisAxis type="y" :gridLine="true" />
							<VisCrosshair :template="wasteCrosshairTemplate" />
							<VisTooltip />
						</VisXYContainer>
					</AsyncSection>

					<AsyncSection
						class="shrink-0"
						:status="wasteDistribution.status.value"
						:empty-text="t('dashboard.charts.noData')"
						@retry="() => wasteDistribution.execute()"
					>
						<p class="mb-1 text-sm font-medium">{{ t('dashboard.charts.wasteDistribution') }}</p>
						<VisXYContainer :data="distributionBarData" :height="24">
							<VisStackedBar :x="() => 0" :y="distributionBarY" :color="distributionColor" :barPadding="0" :roundedCorners="4" />
						</VisXYContainer>
						<VisBulletLegend :items="distributionLegendItems" class="mt-2" />
					</AsyncSection>
				</CardContent>
			</Card>

			<!-- Documents (always) -->
			<Card class="flex min-h-0 flex-col">
				<CardHeader>
					<CardTitle>{{ t('dashboard.cards.documents') }}</CardTitle>
				</CardHeader>
				<CardContent class="flex min-h-0 flex-1 flex-col">
					<Table container-class="min-h-0 flex-1 rounded-md border bg-background">
						<TableBody>
							<TableRow v-for="doc in documents" :key="doc.name">
								<TableCell>{{ doc.name }}</TableCell>
								<TableCell class="text-right">
									<Button
										variant="ghost"
										size="icon-sm"
										as="a"
										:href="doc.url"
										target="_blank"
										:aria-label="t('dashboard.cards.downloadDocument')"
									>
										<Download class="size-4" />
									</Button>
								</TableCell>
							</TableRow>
						</TableBody>
					</Table>
				</CardContent>
			</Card>
		</div>

		<!-- Emptying dialog -->
		<Dialog v-model:open="emptyingDialog">
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{{ t('dashboard.containers.actions.emptying') }}</DialogTitle>
					<DialogDescription>
						{{ t('dashboard.containers.actions.emptyingDescription') }}
					</DialogDescription>
				</DialogHeader>
				<CheckboxField v-model="actionBulk" :label="t('dashboard.containers.actions.bulk')" />
				<DialogFooter>
					<Button variant="outline" :disabled="actionSubmitting" @click="emptyingDialog = false">
						{{ t('dashboard.containers.actions.cancel') }}
					</Button>
					<Button :loading="actionSubmitting" @click="onSubmitEmptying">
						{{ t('dashboard.containers.actions.submit') }}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>

		<!-- Vacation dialog -->
		<Dialog v-model:open="vacationDialog">
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{{ t('dashboard.containers.actions.vacation') }}</DialogTitle>
					<DialogDescription>
						{{ t('dashboard.containers.actions.vacationDescription', { container: actionContainer?.container ?? '' }) }}
					</DialogDescription>
				</DialogHeader>
				<DateRangePicker v-model:start-date="vacationFrom" v-model:end-date="vacationTo" :min-date="todayIso" />
				<CheckboxField v-model="actionBulk" :label="t('dashboard.containers.actions.bulk')" />
				<p class="text-sm text-muted-foreground">*{{ t('dashboard.containers.actions.vacationNote1') }}</p>
				<p class="text-sm text-muted-foreground">*{{ t('dashboard.containers.actions.vacationNote2') }}</p>
				<DialogFooter>
					<Button variant="outline" :disabled="actionSubmitting" @click="vacationDialog = false">
						{{ t('dashboard.containers.actions.cancel') }}
					</Button>
					<Button :loading="actionSubmitting" :disabled="!vacationFrom || !vacationTo" @click="onSubmitVacation">
						{{ t('dashboard.containers.actions.submit') }}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	</div>
</template>
