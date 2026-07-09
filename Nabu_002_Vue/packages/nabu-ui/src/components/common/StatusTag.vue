<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import { Badge } from '@/components/ui/badge'

type StatusVariant = 'default' | 'secondary' | 'outline' | 'success' | 'warning' | 'info' | 'destructive'

const props = withDefaults(defineProps<{
	label?: string
	variant?: StatusVariant
}>(), {
	variant: undefined,
})

const { t } = useI18n()

// Map a free-text status (logical name) to a meaningful colour so a row's
// state is readable without reading the words. Explicit `variant` always wins.
const positive = ['executed', 'processed', 'paid', 'completed', 'done', 'verified', 'active', 'approved', 'delivered', 'closed', 'collected']
const negative = ['overdue', 'blocked', 'rejected', 'cancelled', 'canceled', 'failed', 'error', 'disabled', 'unpaid', 'declined']
const pending = ['requested', 'pending', 'created', 'sent', 'draft', 'new', 'open', 'waiting', 'planned', 'scheduled']
const progress = ['in_progress', 'in progress', 'processing', 'partially_paid', 'partial', 'started', 'busy', 'ongoing']

const resolvedVariant = computed<StatusVariant>(() => {
	if (props.variant) {
		return props.variant
	}

	const key = (props.label ?? '').trim().toLowerCase()
	if (!key) {
		return 'outline'
	}

	if (positive.some((entry) => key.includes(entry))) {
		return 'success'
	}

	if (negative.some((entry) => key.includes(entry))) {
		return 'destructive'
	}

	if (progress.some((entry) => key.includes(entry))) {
		return 'info'
	}

	if (pending.some((entry) => key.includes(entry))) {
		return 'secondary'
	}

	return 'outline'
})
</script>

<template>
	<Badge :variant="resolvedVariant" class="capitalize">
		<template v-if="label">
			{{ label }}
		</template>
		<template v-else>
			{{ t('detail.empty') }}
		</template>
	</Badge>
</template>
