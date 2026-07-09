<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import type { AsyncStatus } from '@/composables/useAsync'
import { Button } from '@cubitec/nabu-ui'
import { Skeleton } from '@cubitec/nabu-ui'

const props = withDefaults(defineProps<{
	status: AsyncStatus
	/** Dims the rendered content while fresh data loads (stale-while-revalidate). */
	revalidating?: boolean
	loadingText?: string
	errorText?: string
	emptyText?: string
}>(), {
	revalidating: false,
})

const emit = defineEmits<{
	retry: []
}>()

const { t } = useI18n()

const resolvedLoadingText = computed(() => props.loadingText ?? t('common.loading'))
const resolvedErrorText = computed(() => props.errorText ?? t('common.error'))
const resolvedEmptyText = computed(() => props.emptyText ?? t('common.empty'))
</script>

<template>
	<div
		:class="props.revalidating ? 'opacity-60 transition-opacity duration-200' : undefined"
		:aria-busy="status === 'loading' || props.revalidating ? 'true' : undefined"
	>
		<template v-if="status === 'loading'">
			<slot name="loading">
				<p class="sr-only">
					{{ resolvedLoadingText }}
				</p>
				<div class="space-y-2">
					<Skeleton class="h-4 w-full" />
					<Skeleton class="h-4 w-5/6" />
					<Skeleton class="h-4 w-2/3" />
				</div>
			</slot>
		</template>

		<template v-else-if="status === 'error'">
			<slot name="error">
				<div class="space-y-3">
					<p class="text-sm text-destructive">
						{{ resolvedErrorText }}
					</p>
					<Button
						variant="outline"
						@click="emit('retry')"
					>
						{{ t('common.retry') }}
					</Button>
				</div>
			</slot>
		</template>

		<template v-else-if="status === 'empty'">
			<slot name="empty">
				<p class="text-sm text-muted-foreground">
					{{ resolvedEmptyText }}
				</p>
			</slot>
		</template>

		<template v-else-if="status === 'success'">
			<slot />
		</template>
	</div>
</template>
