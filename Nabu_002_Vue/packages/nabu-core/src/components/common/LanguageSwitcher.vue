<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import { useLanguageOptions } from '@/composables/useLanguageOptions'
import { useAppStore } from '@/stores/app'

const props = withDefaults(defineProps<{
	/** Visually match sidebar footer selects when true. */
	compact?: boolean
}>(), {
	compact: true,
})

const { t } = useI18n()
const appStore = useAppStore()
const { options } = useLanguageOptions()

const selectClass = props.compact
	? 'h-9 w-full truncate rounded-md border border-input bg-background px-3 text-sm font-medium shadow-sm transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring'
	: 'h-9 rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring'

async function onLanguageChange(event: Event) {
	const value = (event.target as HTMLSelectElement).value
	if (!value || value === appStore.language) {
		return
	}

	await appStore.setLanguage(value)
}
</script>

<template>
	<label
		v-if="options.length > 0"
		class="block w-full"
	>
		<span class="sr-only">{{ t('nav.language') }}</span>
		<select
			:value="appStore.language"
			:class="selectClass"
			@change="onLanguageChange"
		>
			<option
				v-for="option in options"
				:key="option.value"
				:value="option.value"
			>
				{{ option.label }}
			</option>
		</select>
	</label>
</template>
