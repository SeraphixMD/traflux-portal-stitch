<script setup lang="ts">
import { computed } from 'vue'
import { ChevronDown, ChevronUp, ChevronsUpDown } from '@lucide/vue'

import TableHead from './TableHead.vue'

const props = defineProps<{
	label: string
	field: string
	orderBy: string[]
}>()

const emit = defineEmits<{
	sort: [field: string]
}>()

const direction = computed((): 'asc' | 'desc' | null => {
	const asc = `${props.field} asc`
	const desc = `${props.field} desc`

	if (props.orderBy.includes(asc)) {
		return 'asc'
	}

	if (props.orderBy.includes(desc)) {
		return 'desc'
	}

	return null
})

function onClick() {
	emit('sort', props.field)
}
</script>

<template>
	<TableHead
		class="cursor-pointer select-none"
		@click="onClick"
	>
		<span class="inline-flex items-center gap-1">
			{{ label }}
			<ChevronUp
				v-if="direction === 'asc'"
				class="size-4"
			/>
			<ChevronDown
				v-else-if="direction === 'desc'"
				class="size-4"
			/>
			<ChevronsUpDown
				v-else
				class="size-4 opacity-50"
			/>
		</span>
	</TableHead>
</template>
