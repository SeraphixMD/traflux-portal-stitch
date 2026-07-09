<script setup lang="ts">
import { computed, useId, type HTMLAttributes } from 'vue'

import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const modelValue = defineModel<boolean>({ default: false })

const props = defineProps<{
	label: string
	disabled?: boolean
	id?: string
	class?: HTMLAttributes['class']
}>()

const generatedId = useId()
const fieldId = computed(() => props.id ?? generatedId)
</script>

<template>
	<div :class="cn('flex items-center gap-2', props.class)">
		<Checkbox :id="fieldId" v-model="modelValue" :disabled="props.disabled" />
		<Label :for="fieldId" class="font-normal">{{ props.label }}</Label>
	</div>
</template>
