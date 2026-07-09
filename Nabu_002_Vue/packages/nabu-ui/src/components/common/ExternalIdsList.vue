<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import StatusTag from '@/components/common/StatusTag.vue'

export type ExternalIdEntry = { type?: string; value?: string } | string

const props = defineProps<{
	ids?: ExternalIdEntry[]
}>()

const { t } = useI18n()

const normalized = computed(() => {
	if (!props.ids?.length) {
		return []
	}

	return props.ids.map((entry) => {
		if (typeof entry === 'string') {
			return { type: undefined, value: entry, label: entry }
		}

		const type = entry.type?.trim()
		const value = entry.value?.trim() ?? ''
		const label = type && value ? `${type}: ${value}` : (type || value)

		return { type, value, label }
	}).filter((entry) => entry.label.length > 0)
})

const isEmpty = computed(() => normalized.value.length === 0)
</script>

<template>
	<span
		v-if="isEmpty"
		class="text-sm text-muted-foreground"
	>
		{{ t('detail.empty') }}
	</span>
	<div
		v-else
		class="flex flex-wrap gap-2"
	>
		<StatusTag
			v-for="(entry, index) in normalized"
			:key="`${entry.label}-${index}`"
			:label="entry.label"
			variant="outline"
		/>
	</div>
</template>
