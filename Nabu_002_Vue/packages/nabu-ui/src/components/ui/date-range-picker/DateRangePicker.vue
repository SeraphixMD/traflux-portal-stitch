<script setup lang="ts">
// nabu component: date-range picker with ISO-string (yyyy-MM-dd) models and an
// optional preset sidebar, composed from the canonical RangeCalendar + Popover.
import { computed, ref, shallowRef, watch, type HTMLAttributes } from 'vue'
import {
	getLocalTimeZone,
	parseDate,
	today,
	type DateValue,
} from '@internationalized/date'
import { Calendar as CalendarIcon } from '@lucide/vue'
import type { DateRange } from 'reka-ui'
import { useI18n } from 'vue-i18n'

import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { RangeCalendar } from '@/components/ui/range-calendar'
import { formatDate } from '@/lib/date'
import { cn } from '@/lib/utils'

import { findMatchingPreset, type DateRangePreset } from './types'

const startDate = defineModel<string | null>('startDate', { default: null })
const endDate = defineModel<string | null>('endDate', { default: null })

const props = withDefaults(defineProps<{
	class?: HTMLAttributes['class']
	disabled?: boolean
	placeholder?: string
	variant?: 'outline' | 'ghost'
	/** ISO date (yyyy-MM-dd) — dates before this are not selectable. */
	minDate?: string
	presets?: DateRangePreset[]
	presetsTitle?: string
	presetsLoading?: boolean
	presetsEmpty?: string
}>(), {
	variant: 'outline',
	presetsLoading: false,
})

const emit = defineEmits<{
	change: []
}>()

const { t } = useI18n()
const open = ref(false)

const minValue = computed(() => parseModelDate(props.minDate))
const calendarRange = shallowRef<DateRange>({ start: undefined, end: undefined })
const placeholderDate = shallowRef<DateValue>(today(getLocalTimeZone()))

const selectedPresetId = computed(() => (
	findMatchingPreset(props.presets, startDate.value, endDate.value)?.id ?? null
))

const showPresets = computed(() => (
	props.presetsLoading
	|| !!props.presetsTitle
	|| (props.presets?.length ?? 0) > 0
))

function parseModelDate(iso: string | null | undefined): DateValue | undefined {
	if (!iso) {
		return undefined
	}

	try {
		return parseDate(iso)
	}
	catch {
		return undefined
	}
}

function syncCalendarFromModels() {
	const start = parseModelDate(startDate.value)
	const end = parseModelDate(endDate.value)
	calendarRange.value = { start, end }
	if (start) {
		placeholderDate.value = start
	}
}

function applyRange(start: string, end: string, close = true) {
	const ordered = start <= end ? { start, end } : { start: end, end: start }
	startDate.value = ordered.start
	endDate.value = ordered.end
	calendarRange.value = {
		start: parseModelDate(ordered.start),
		end: parseModelDate(ordered.end),
	}
	if (close) {
		open.value = false
	}
	emit('change')
}

watch([startDate, endDate], () => {
	syncCalendarFromModels()
}, { immediate: true })

function onRangeUpdate(range: DateRange | null) {
	if (!range || (!range.start && !range.end)) {
		calendarRange.value = { start: undefined, end: undefined }
		if (startDate.value || endDate.value) {
			startDate.value = null
			endDate.value = null
			emit('change')
		}
		return
	}

	calendarRange.value = range

	if (!range.start || !range.end) {
		return
	}

	applyRange(range.start.toString(), range.end.toString())
}

function selectPreset(preset: DateRangePreset) {
	applyRange(preset.start, preset.end)
}

const displayLabel = computed(() => {
	if (!startDate.value || !endDate.value) {
		return props.placeholder ?? t('form.selectPlaceholder')
	}

	const preset = findMatchingPreset(props.presets, startDate.value, endDate.value)
	if (preset) {
		return preset.label
	}

	return `${formatDate(startDate.value)} – ${formatDate(endDate.value)}`
})

const triggerClass = computed(() => cn(
	'w-full justify-start text-left font-normal',
	!(startDate.value && endDate.value) && 'text-muted-foreground',
	props.class,
))
</script>

<template>
	<Popover v-model:open="open">
		<PopoverTrigger as-child>
			<Button
				:variant="props.variant"
				:disabled="props.disabled"
				:class="triggerClass"
			>
				<CalendarIcon class="size-4 shrink-0 opacity-70" />
				<span class="truncate">{{ displayLabel }}</span>
			</Button>
		</PopoverTrigger>
		<PopoverContent class="w-auto max-w-[calc(100vw-2rem)] p-0" align="start">
			<div class="flex flex-col sm:flex-row">
				<div
					v-if="showPresets"
					class="border-b border-border p-3 sm:w-52 sm:border-b-0 sm:border-r"
				>
					<p
						v-if="presetsTitle"
						class="mb-2 text-sm font-semibold text-foreground"
					>
						{{ presetsTitle }}
					</p>
					<p
						v-if="presetsLoading"
						class="text-sm text-muted-foreground"
					>
						{{ t('form.loading') }}
					</p>
					<p
						v-else-if="presetsEmpty && !(presets?.length)"
						class="text-sm text-muted-foreground"
					>
						{{ presetsEmpty }}
					</p>
					<div
						v-else-if="presets?.length"
						class="flex max-h-48 flex-wrap gap-2 overflow-y-auto sm:max-h-none sm:flex-col sm:flex-nowrap"
					>
						<Button
							v-for="preset in presets"
							:key="preset.id"
							variant="outline"
							size="sm"
							class="h-auto justify-start whitespace-normal px-3 py-2 text-left"
							:class="selectedPresetId === preset.id && 'border-primary bg-primary/10'"
							@click="selectPreset(preset)"
						>
							{{ preset.label }}
						</Button>
					</div>
				</div>

				<RangeCalendar
					:model-value="calendarRange"
					:placeholder="placeholderDate"
					:min-value="minValue"
					:number-of-months="2"
					paged-navigation
					@update:model-value="onRangeUpdate"
					@update:placeholder="placeholderDate = $event"
				/>
			</div>
		</PopoverContent>
	</Popover>
</template>
