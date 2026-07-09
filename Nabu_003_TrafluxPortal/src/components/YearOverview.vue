<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { readableTextColor } from '@/api/planning'

export type YearMarker = {
	date: string // ISO; only the date portion is used
	color: string
}

const props = defineProps<{
	year: number
	markers: YearMarker[]
}>()

const { locale } = useI18n()

function localDateKey(date: Date): string {
	const y = date.getFullYear()
	const m = String(date.getMonth() + 1).padStart(2, '0')
	const d = String(date.getDate()).padStart(2, '0')
	return `${y}-${m}-${d}`
}

const colorsByDay = computed(() => {
	const map = new Map<string, string[]>()
	for (const marker of props.markers) {
		const key = marker.date.slice(0, 10)
		const list = map.get(key)
		if (list) {
			if (!list.includes(marker.color)) list.push(marker.color)
		}
		else {
			map.set(key, [marker.color])
		}
	}
	return map
})

const weekdayInitials = computed(() => {
	const fmt = new Intl.DateTimeFormat(locale.value, { weekday: 'narrow' })
	return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2024, 0, 1 + i)))
})

type MiniDay = { key: string; day: number | null; colors: string[]; isWeekend: boolean }
type MiniMonth = { label: string; weeks: MiniDay[][] }

const months = computed<MiniMonth[]>(() => {
	const monthFmt = new Intl.DateTimeFormat(locale.value, { month: 'long' })
	return Array.from({ length: 12 }, (_, monthIndex) => {
		const first = new Date(props.year, monthIndex, 1)
		const startOffset = (first.getDay() + 6) % 7
		const daysInMonth = new Date(props.year, monthIndex + 1, 0).getDate()

		const cells: MiniDay[] = []
		for (let i = 0; i < startOffset; i++) {
			cells.push({ key: `pad-${monthIndex}-${i}`, day: null, colors: [], isWeekend: false })
		}
		for (let d = 1; d <= daysInMonth; d++) {
			const date = new Date(props.year, monthIndex, d)
			const key = localDateKey(date)
			const colors = colorsByDay.value.get(key) ?? []
			const weekday = date.getDay()
			cells.push({ key, day: d, colors, isWeekend: weekday === 0 || weekday === 6 })
		}
		while (cells.length % 7 !== 0) {
			cells.push({ key: `tail-${monthIndex}-${cells.length}`, day: null, colors: [], isWeekend: false })
		}

		const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7))
		return { label: monthFmt.format(first), weeks }
	})
})

function dayTextColor(colors: string[]): string | undefined {
	if (colors.length === 0) return undefined
	if (colors.length === 1) return readableTextColor(colors[0])
	return '#1f2937'
}
</script>

<template>
	<div class="grid grid-cols-2 gap-x-6 gap-y-4 xl:grid-cols-4">
		<div v-for="month in months" :key="month.label">
			<div class="mb-1 text-center text-xs font-semibold capitalize text-primary">{{ month.label }}</div>
			<table class="w-full border-collapse">
				<thead>
					<tr>
						<th
							v-for="(d, i) in weekdayInitials"
							:key="i"
							class="py-0.5 text-center text-[10px] font-normal text-muted-foreground"
						>
							{{ d }}
						</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="(week, wi) in month.weeks" :key="wi">
						<td
							v-for="cell in week"
							:key="cell.key"
							class="relative h-5 border border-border/40 text-center text-[10px] tabular-nums"
							:class="[
								!cell.day && 'bg-muted/20',
								cell.isWeekend && cell.day && 'font-medium text-primary',
							]"
						>
							<div
								v-if="cell.colors.length"
								class="absolute inset-0 flex"
							>
								<div
									v-for="(color, ci) in cell.colors"
									:key="ci"
									class="flex-1"
									:style="{ backgroundColor: color }"
								/>
							</div>
							<span
								v-if="cell.day"
								class="relative z-10"
								:style="dayTextColor(cell.colors) ? { color: dayTextColor(cell.colors) } : undefined"
							>
								{{ cell.day }}
							</span>
						</td>
					</tr>
				</tbody>
			</table>
		</div>
	</div>
</template>
