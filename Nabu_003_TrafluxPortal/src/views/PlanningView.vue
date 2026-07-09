<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouteQuery } from '@vueuse/router'
import { ChevronLeft, ChevronRight, ChevronsUpDown, Check, X } from '@lucide/vue'
import { AsyncCombobox, useToastStore } from '@cubitec/nabu-core'
import {
	Button,
	cn,
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	FormField,
	Popover,
	PopoverContent,
	PopoverTrigger,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@cubitec/nabu-ui'

import EventCalendar, { type CalendarEvent } from '@/components/EventCalendar.vue'
import YearOverview, { type YearMarker } from '@/components/YearOverview.vue'
import {
	customerCodeSource,
	eventColor,
	fetchCollections,
	fetchLegend,
	fetchPlanningBranches,
	readableTextColor,
	type Collection,
	type LegendEntry,
	type PlanningBranch,
} from '@/api/planning'
import { useSessionStore } from '@/stores/session'

const { t } = useI18n()
const session = useSessionStore()
const toastStore = useToastStore()

const isCustomerContext = computed(() => session.activeContext?.componentName === 'customer')

// Customer selection (only relevant for project / group contexts).
const selectedCustomerId = ref<string | null>(null)
const customerSource = computed(() =>
	session.activeContextId ? customerCodeSource(session.activeContextId) : null,
)
const customerId = computed<string | null>(() =>
	isCustomerContext.value ? session.activeContextId : selectedCustomerId.value,
)

const scale = useRouteQuery<'month' | 'year'>('scale', 'month', { mode: 'replace' })

// Filters + reference data.
const branches = ref<PlanningBranch[]>([])
const selectedBranchId = ref<string | undefined>(undefined)
const legend = ref<LegendEntry[]>([])
const selectedTransportTypeId = ref<string | undefined>(undefined)

// Month view state (range is driven by the calendar).
const monthFrom = ref<string | null>(null)
const monthUntil = ref<string | null>(null)
const monthEvents = ref<CalendarEvent[]>([])
const monthLoading = ref(false)

// Year view state.
const year = ref(new Date().getFullYear())
const yearMarkers = ref<YearMarker[]>([])

function toEvents(rows: Collection[]): CalendarEvent[] {
	return rows.map((row, i) => {
		const color = eventColor(row.transportType)
		return {
			id: `${row.reportId}-${i}`,
			date: row.loadDate,
			title: row.title || row.transportType || '',
			type: row.transportType,
			color,
			textColor: readableTextColor(color),
		}
	})
}

async function loadCustomerMeta(id: string) {
	try {
		const [b, l] = await Promise.all([fetchPlanningBranches(id), fetchLegend(id)])
		branches.value = b
		legend.value = l
	}
	catch {
		branches.value = []
		legend.value = []
	}
}

async function loadMonth() {
	if (!customerId.value || !monthFrom.value || !monthUntil.value) return
	monthLoading.value = true
	try {
		const rows = await fetchCollections(customerId.value, {
			loadFrom: monthFrom.value,
			loadUntil: monthUntil.value,
			transportTypeIds: selectedTransportTypeId.value ? [selectedTransportTypeId.value] : undefined,
			branchNr: selectedBranchId.value,
		})
		monthEvents.value = toEvents(rows)
	}
	catch (error) {
		toastStore.reportError(error)
		monthEvents.value = []
	}
	finally {
		monthLoading.value = false
	}
}

async function loadYear() {
	if (!customerId.value) return
	try {
		const rows = await fetchCollections(customerId.value, {
			year: year.value,
			branchNr: selectedBranchId.value,
			aggregateToOther: true,
		})
		yearMarkers.value = rows.map((row) => ({ date: row.loadDate, color: eventColor(row.transportType) }))
	}
	catch (error) {
		toastStore.reportError(error)
		yearMarkers.value = []
	}
}

function onRangeChange(range: { from: string; to: string }) {
	monthFrom.value = range.from
	monthUntil.value = range.to
	void loadMonth()
}

function reload() {
	if (!customerId.value) return
	if (scale.value === 'year') void loadYear()
	else void loadMonth()
}

watch(customerId, (id) => {
	selectedBranchId.value = undefined
	selectedTransportTypeId.value = undefined
	if (id) {
		void loadCustomerMeta(id)
		reload()
	}
	else {
		branches.value = []
		legend.value = []
		monthEvents.value = []
		yearMarkers.value = []
	}
}, { immediate: true })

watch([selectedBranchId, selectedTransportTypeId], reload)
watch(scale, reload)
watch(year, () => { if (scale.value === 'year') void loadYear() })

const branchName = computed(() => branches.value.find((b) => b.id === selectedBranchId.value)?.name)
const transportTypeName = computed(() => legend.value.find((l) => l.id === selectedTransportTypeId.value)?.title)

const branchPopoverOpen = ref(false)

function branchLabel(id: string) {
	const b = branches.value.find((br) => br.id === id)
	return b ? (b.address ? `${b.name} (${b.address})` : b.name) : ''
}
</script>

<template>
	<div class="space-y-6">
		<!-- Customer picker for project / group contexts -->
		<div v-if="!isCustomerContext" class="max-w-sm">
			<FormField :label="t('planning.customer')">
				<AsyncCombobox
					v-if="customerSource"
					v-model="selectedCustomerId"
					:source="customerSource"
					:placeholder="t('planning.chooseCustomer')"
				/>
			</FormField>
		</div>

		<p v-if="!customerId" class="text-muted-foreground">{{ t('planning.choosePrompt') }}</p>

		<template v-else>
			<!-- Toolbar -->
			<div class="flex flex-wrap items-center gap-3">
				<Popover v-if="branches.length > 1" v-model:open="branchPopoverOpen">
					<PopoverTrigger as-child>
						<Button variant="outline" role="combobox" :aria-expanded="branchPopoverOpen" class="h-9 w-[260px] justify-between text-sm font-normal">
							<span :class="!selectedBranchId && 'text-muted-foreground'">
								{{ selectedBranchId ? branchLabel(selectedBranchId) : t('planning.branch') }}
							</span>
							<ChevronsUpDown class="ml-2 size-4 shrink-0 opacity-50" />
						</Button>
					</PopoverTrigger>
					<PopoverContent class="w-[300px] p-0" align="start">
						<Command>
							<CommandInput :placeholder="t('planning.searchBranch')" />
							<CommandList>
								<CommandEmpty>{{ t('planning.noBranches') }}</CommandEmpty>
								<CommandGroup>
									<CommandItem
										v-for="b in branches"
										:key="b.id"
										:value="b.address ? `${b.name} ${b.address}` : b.name"
										@select="() => { selectedBranchId = selectedBranchId === b.id ? undefined : b.id; branchPopoverOpen = false }"
									>
										<Check :class="cn('mr-2 size-4', selectedBranchId === b.id ? 'opacity-100' : 'opacity-0')" />
										{{ b.address ? `${b.name} (${b.address})` : b.name }}
									</CommandItem>
								</CommandGroup>
							</CommandList>
						</Command>
					</PopoverContent>
				</Popover>

				<Select v-if="scale === 'month' && legend.length" v-model="selectedTransportTypeId">
					<SelectTrigger class="h-9 w-[200px] text-sm">
						<SelectValue :placeholder="t('planning.transportType')" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem v-for="l in legend" :key="l.id" :value="l.id">{{ l.title || l.name }}</SelectItem>
					</SelectContent>
				</Select>

				<div class="ml-auto inline-flex gap-1">
					<Button :variant="scale === 'month' ? 'default' : 'outline'" size="sm" data-testid="planning-scale-month" @click="scale = 'month'">
						{{ t('planning.monthView') }}
					</Button>
					<Button :variant="scale === 'year' ? 'default' : 'outline'" size="sm" data-testid="planning-scale-year" @click="scale = 'year'">
						{{ t('planning.yearView') }}
					</Button>
				</div>
			</div>

			<!-- Active filter tags -->
			<div v-if="branchName || (scale === 'month' && transportTypeName)" class="flex flex-wrap gap-2">
				<button
					v-if="branchName"
					type="button"
					class="inline-flex items-center gap-1 rounded border px-2 py-1 text-xs"
					@click="selectedBranchId = undefined"
				>
					{{ t('planning.branch') }}: {{ branchName }} <X class="size-3" />
				</button>
				<button
					v-if="scale === 'month' && transportTypeName"
					type="button"
					class="inline-flex items-center gap-1 rounded border px-2 py-1 text-xs"
					@click="selectedTransportTypeId = undefined"
				>
					{{ t('planning.transportType') }}: {{ transportTypeName }} <X class="size-3" />
				</button>
			</div>

			<!-- Month view -->
			<template v-if="scale === 'month'">
				<EventCalendar :events="monthEvents" :loading="monthLoading" @range-change="onRangeChange" />

				<div v-if="legend.length" class="space-y-2">
					<h3 class="text-sm font-semibold">{{ t('planning.legend') }}</h3>
					<div class="flex flex-wrap gap-2">
						<span
							v-for="l in legend"
							:key="l.id"
							class="inline-flex items-center gap-1.5 rounded border px-2 py-1 text-xs"
						>
							<span class="size-3 rounded-sm" :style="{ backgroundColor: eventColor(l.name) }" />
							{{ l.title || l.name }}
						</span>
					</div>
				</div>
			</template>

			<!-- Year view -->
			<template v-else>
				<div class="flex items-center gap-2">
					<Button variant="outline" size="icon-sm" :aria-label="t('planning.prevYear')" @click="year--">
						<ChevronLeft class="size-4" />
					</Button>
					<Button variant="outline" size="icon-sm" :aria-label="t('planning.nextYear')" @click="year++">
						<ChevronRight class="size-4" />
					</Button>
					<span class="ml-1 text-lg font-semibold tabular-nums">{{ year }}</span>
				</div>

				<YearOverview :year="year" :markers="yearMarkers" data-testid="year-overview" />

				<div v-if="legend.length" class="flex flex-wrap gap-2">
					<span
						v-for="l in legend"
						:key="l.id"
						class="inline-flex items-center gap-1.5 rounded border px-2 py-1 text-xs"
					>
						<span class="size-3 rounded-sm" :style="{ backgroundColor: eventColor(l.name) }" />
						{{ l.title || l.name }}
					</span>
				</div>

				<div class="border-t pt-4 text-sm text-muted-foreground">
					<div class="font-semibold text-foreground">{{ t('planning.contactTitle') }}</div>
					<div>ophaling{{ '@' }}traflux.be</div>
					<div>+32 (0) 11 51 62 70</div>
				</div>
			</template>
		</template>
	</div>
</template>
