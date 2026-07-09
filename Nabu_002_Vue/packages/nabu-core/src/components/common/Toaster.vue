<script setup lang="ts">
import { X } from '@lucide/vue'
import { useI18n } from 'vue-i18n'

import { Button } from '@cubitec/nabu-ui'
import { cn } from '@cubitec/nabu-ui'
import { useToastStore, type ToastVariant } from '@/stores/toast'

const toastStore = useToastStore()
const { t } = useI18n()

function variantClass(variant: ToastVariant) {
	switch (variant) {
		case 'success':
			return 'border-emerald-600/30 bg-emerald-50 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-50'
		case 'error':
			return 'border-destructive/30 bg-destructive/10 text-destructive'
		default:
			return 'border-border bg-muted text-muted-foreground'
	}
}
</script>

<template>
	<div
		class="pointer-events-none fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-2"
		aria-live="polite"
	>
		<div
			v-for="toast in toastStore.toasts"
			:key="toast.id"
			:class="cn(
				'pointer-events-auto flex items-start gap-3 rounded-lg border p-4 shadow-lg',
				variantClass(toast.variant),
			)"
			role="status"
		>
			<div class="min-w-0 flex-1">
				<p
					v-if="toast.title"
					class="text-sm font-semibold"
				>
					{{ toast.title }}
				</p>
				<p class="text-sm">
					{{ toast.message }}
				</p>
			</div>
			<Button
				variant="ghost"
				size="icon"
				class="h-8 w-8 shrink-0"
				:aria-label="t('common.dismiss')"
				@click="toastStore.dismiss(toast.id)"
			>
				<X class="h-4 w-4" />
			</Button>
		</div>
	</div>
</template>
