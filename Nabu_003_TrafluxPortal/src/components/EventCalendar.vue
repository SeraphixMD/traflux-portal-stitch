<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { Button, Spinner, cn } from '@cubitec/nabu-ui'

export type CalendarEvent = {
	id: string
	date: string // ISO; only the date portion is used
	title: string
	type?: string // transport-type code, drives the colour
	color: string
	textColor: string
}

const props = defineProps<{
	events: CalendarEvent[]
	loading?: boolean
}>()

const emit = defineEmits<{
	/** Fired on mount and on every month change so the parent can refetch. */
	(e: 'range-change', range: { from: string; to: string }): void
	(e: 'select-event', event: CalendarEvent): void
}>()

const { locale } = useI18n()

// First-of-month for the visible month; defaults to the current month.
const today = new Date()
const viewDate = ref(new Date(today.getFullYear(), today.getMonth(), 1))

function localDateKey(date: Date): string {
	const y = date.getFullYear()
	const m = String(date.getMonth() + 1).padStart(2, '0')
	const d = String(date.getDate()).padStart(2, '0')
	return `${y}-${m}-${d}`
}

const monthLabel = computed(() =>
	new Intl.DateTimeFormat(locale.value, { month: 'long', year: 'numeric' }).format(viewDate.value),
)

// Monday-first weekday headers (Belgian/European convention).
const weekdayLabels = computed(() => {
	const fmt = new Intl.DateTimeFormat(locale.value, { weekday: 'short' })
	// 2024-01-01 is a Monday — walk Mon..Sun.
	return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2024, 0, 1 + i)))
})

type DayCell = {
	date: Date
	key: string
	inMonth: boolean
	isToday: boolean
	isWeekend: boolean
	events: CalendarEvent[]
}

// Group events by their date key once per events/month change.
const eventsByDay = computed(() => {
	const map = new Map<string, CalendarEvent[]>()
	for (const event of props.events) {
		const key = event.date.slice(0, 10)
		const list = map.get(key)
		if (list) list.push(event)
		else map.set(key, [event])
	}
	return map
})

const weeks = computed<DayCell[][]>(() => {
	const first = viewDate.value
	const monthIndex = first.getMonth()
	const startOffset = (first.getDay() + 6) % 7 // Monday = 0
	const gridStart = new Date(first.getFullYear(), monthIndex, 1 - startOffset)
	const todayKey = localDateKey(today)

	const cells: DayCell[] = Array.from({ length: 42 }, (_, i) => {
		const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i)
		const key = localDateKey(date)
		const weekday = date.getDay()
		return {
			date,
			key,
			inMonth: date.getMonth() === monthIndex,
			isToday: key === todayKey,
			isWeekend: weekday === 0 || weekday === 6,
			events: eventsByDay.value.get(key) ?? [],
		}
	})

	return Array.from({ length: 6 }, (_, w) => cells.slice(w * 7, w * 7 + 7))
})

function emitRange() {
	const first = viewDate.value
	const last = new Date(first.getFullYear(), first.getMonth() + 1, 0)
	emit('range-change', { from: localDateKey(first), to: localDateKey(last) })
}

function shiftMonth(delta: number) {
	viewDate.value = new Date(viewDate.value.getFullYear(), viewDate.value.getMonth() + delta, 1)
}

function goToday() {
	viewDate.value = new Date(today.getFullYear(), today.getMonth(), 1)
}

watch(viewDate, emitRange, { immediate: true })
</script>

<template>
	<div class="flex flex-col gap-3">
		<div class="flex items-center gap-2">
			<Button variant="outline" size="icon-sm" :aria-label="$t('planning.prevMonth')" @click="shiftMonth(-1)">
				<ChevronLeft class="size-4" />
			</Button>
			<Button variant="outline" size="icon-sm" :aria-label="$t('planning.nextMonth')" @click="shiftMonth(1)">
				<ChevronRight class="size-4" />
			</Button>
			<Button variant="outline" size="sm" @click="goToday">{{ $t('planning.today') }}</Button>
			<span class="ml-2 text-lg font-semibold capitalize">{{ monthLabel }}</span>
			<Spinner v-if="loading" class="ml-2 size-4 text-muted-foreground" />
		</div>

		<div class="overflow-hidden rounded-md border bg-background" data-testid="event-calendar">
			<div class="grid grid-cols-7 border-b bg-muted/50 text-xs font-medium text-muted-foreground">
				<div v-for="day in weekdayLabels" :key="day" class="px-2 py-1.5 text-center capitalize">
					{{ day }}
				</div>
			</div>
			<div v-for="(week, wi) in weeks" :key="wi" class="grid grid-cols-7 border-b last:border-b-0">
				<div
					v-for="cell in week"
					:key="cell.key"
					:class="cn(
						'min-h-24 border-r p-1 last:border-r-0',
						!cell.inMonth && 'bg-muted/30 text-muted-foreground',
						cell.isWeekend && cell.inMonth && 'bg-muted/20',
						cell.isToday && 'bg-primary/5',
					)"
				>
					<div :class="cn('mb-1 text-right text-xs', cell.isToday && 'font-bold text-primary')">
						{{ cell.date.getDate() }}
					</div>
					<div class="flex flex-col gap-0.5">
						<button
							v-for="event in cell.events"
							:key="event.id"
							type="button"
							class="truncate rounded px-1 py-0.5 text-left text-xs hover:opacity-80"
							:style="{ backgroundColor: event.color, color: event.textColor }"
							:title="event.title"
							@click="emit('select-event', event)"
						>
							{{ event.title }}
						</button>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>
