<script setup lang="ts">
// nabu component: single-date picker with an ISO-string (yyyy-MM-dd) model,
// composed from the canonical Calendar + Popover + Button.
import { computed, ref, shallowRef, watch, type HTMLAttributes } from 'vue'
import {
	getLocalTimeZone,
	parseDate,
	today,
	type DateValue,
} from '@internationalized/date'
import { Calendar as CalendarIcon } from '@lucide/vue'
import { useI18n } from 'vue-i18n'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { formatDate } from '@/lib/date'
import { cn } from '@/lib/utils'

const modelValue = defineModel<string | null>({ default: null })

const props = defineProps<{
	class?: HTMLAttributes['class']
	disabled?: boolean
	placeholder?: string
}>()

const { t } = useI18n()
const open = ref(false)

const calendarValue = shallowRef<DateValue | undefined>(undefined)
const placeholderDate = shallowRef<DateValue>(today(getLocalTimeZone()))

watch(modelValue, (iso) => {
	if (!iso) {
		calendarValue.value = undefined
		return
	}

	try {
		const parsed = parseDate(iso)
		calendarValue.value = parsed
		placeholderDate.value = parsed
	}
	catch {
		calendarValue.value = undefined
	}
}, { immediate: true })

function onCalendarUpdate(value: DateValue | undefined) {
	calendarValue.value = value
	modelValue.value = value ? value.toString() : null
	if (value) {
		open.value = false
	}
}

const displayLabel = computed(() => {
	if (!modelValue.value) {
		return props.placeholder ?? t('form.selectPlaceholder')
	}

	return formatDate(modelValue.value)
})
</script>

<template>
	<Popover v-model:open="open">
		<PopoverTrigger as-child>
			<Button
				variant="outline"
				:disabled="props.disabled"
				:class="cn(
					'w-full justify-start text-left font-normal',
					!modelValue && 'text-muted-foreground',
					props.class,
				)"
			>
				<CalendarIcon class="size-4 shrink-0 opacity-70" />
				<span class="truncate">{{ displayLabel }}</span>
			</Button>
		</PopoverTrigger>
		<PopoverContent class="w-auto p-0" align="start">
			<Calendar
				:model-value="calendarValue"
				:placeholder="placeholderDate"
				@update:model-value="onCalendarUpdate"
				@update:placeholder="placeholderDate = $event"
			/>
		</PopoverContent>
	</Popover>
</template>
