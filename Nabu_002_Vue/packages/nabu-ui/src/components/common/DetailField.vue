<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
	label: string
	value?: string | number | null
}>()

const slots = useSlots()
const { t } = useI18n()

const displayValue = computed(() => {
	if (slots.default) {
		return null
	}

	if (props.value === null || props.value === undefined || props.value === '') {
		return t('detail.empty')
	}

	return String(props.value)
})
</script>

<template>
	<div class="space-y-1">
		<div class="text-xs text-muted-foreground">
			{{ label }}
		</div>
		<div class="text-sm">
			<slot>{{ displayValue }}</slot>
		</div>
	</div>
</template>
