<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'

import { cn } from '@/lib/utils'

const modelValue = defineModel<string | null>({ default: null })

const props = defineProps<{
	class?: HTMLAttributes['class']
	disabled?: boolean
	id?: string
}>()

const inputValue = computed({
	get() {
		return modelValue.value ?? ''
	},
	set(value: string) {
		modelValue.value = value === '' ? null : value
	},
})
</script>

<template>
	<input
		:id="props.id"
		v-model="inputValue"
		type="date"
		:disabled="props.disabled"
		:class="cn(
			'flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
			props.class,
		)"
	>
</template>
