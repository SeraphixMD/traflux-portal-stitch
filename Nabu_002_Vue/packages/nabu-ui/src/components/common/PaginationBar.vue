<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { Button } from '@/components/ui/button'

const props = defineProps<{
	hasPrevious: boolean
	hasNext: boolean
	current?: number
	total?: number
	/** While true both buttons disable and the last-clicked one shows a spinner. */
	loading?: boolean
}>()

const emit = defineEmits<{
	previous: []
	next: []
}>()

const { t } = useI18n()

// Remember which side was clicked so the spinner lands on that button;
// cleared once the load settles (covers loads triggered elsewhere too).
const lastClicked = ref<'previous' | 'next' | null>(null)

watch(() => props.loading, (loading) => {
	if (!loading) {
		lastClicked.value = null
	}
})

function onClick(side: 'previous' | 'next') {
	lastClicked.value = side
	if (side === 'previous') {
		emit('previous')
	}
	else {
		emit('next')
	}
}

const pageLabel = computed(() => {
	const current = props.current ?? 0
	const total = props.total ?? 0

	if (current <= 0 || total <= 0) {
		return ''
	}

	return t('common.pageOf', { current, total })
})
</script>

<template>
	<div class="flex items-center justify-between gap-4">
		<Button
			variant="outline"
			:disabled="!hasPrevious || loading"
			:loading="loading && lastClicked === 'previous'"
			@click="onClick('previous')"
		>
			{{ t('common.previous') }}
		</Button>
		<span
			v-if="pageLabel"
			class="text-sm text-muted-foreground"
		>
			{{ pageLabel }}
		</span>
		<Button
			variant="outline"
			:disabled="!hasNext || loading"
			:loading="loading && lastClicked === 'next'"
			@click="onClick('next')"
		>
			{{ t('common.next') }}
		</Button>
	</div>
</template>
