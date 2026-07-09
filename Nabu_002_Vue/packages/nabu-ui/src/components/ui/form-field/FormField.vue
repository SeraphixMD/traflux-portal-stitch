<script setup lang="ts">
import { computed, useId, type HTMLAttributes } from 'vue'

import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const props = defineProps<{
	label?: string
	error?: string
	helper?: string
	required?: boolean
	id?: string
	class?: HTMLAttributes['class']
}>()

// Always have an id so the label is associated with the control: the default
// slot receives it (`v-slot="{ id }"`) to bind on the input.
const generatedId = useId()
const fieldId = computed(() => props.id ?? generatedId)
</script>

<template>
	<div :class="cn('space-y-2', props.class)">
		<!-- nabu addition: the label row hosts an optional trailing slot, the canon
		login-01/03 "Forgot your password?" placement next to the field label. -->
		<div
			v-if="props.label"
			class="flex items-center"
		>
			<Label
				:for="fieldId"
				class="flex items-center gap-1"
			>
				<span>{{ props.label }}</span>
				<span
					v-if="props.required"
					class="text-destructive"
					aria-hidden="true"
				>*</span>
			</Label>
			<slot name="label-end" />
		</div>
		<slot :id="fieldId" />
		<p
			v-if="props.helper && !props.error"
			class="text-sm text-muted-foreground"
		>
			{{ props.helper }}
		</p>
		<p
			v-if="props.error"
			class="text-sm text-destructive"
			role="alert"
		>
			{{ props.error }}
		</p>
	</div>
</template>
