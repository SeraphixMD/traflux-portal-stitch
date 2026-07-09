<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue'
import { Eye, EyeOff } from '@lucide/vue'
import { useI18n } from 'vue-i18n'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const modelValue = defineModel<string>({ default: '' })

const props = defineProps<{
	class?: HTMLAttributes['class']
	placeholder?: string
	disabled?: boolean
	id?: string
	autocomplete?: string
	required?: boolean
}>()

const { t } = useI18n()
const visible = ref(false)

const inputType = computed(() => (visible.value ? 'text' : 'password'))
const toggleLabel = computed(() => (
	visible.value ? t('form.hidePassword') : t('form.showPassword')
))
</script>

<template>
	<div :class="cn('relative', props.class)">
		<Input
			:id="props.id"
			v-model="modelValue"
			:type="inputType"
			:placeholder="props.placeholder"
			:disabled="props.disabled"
			:autocomplete="props.autocomplete"
			:required="props.required"
			class="pr-10"
		/>
		<Button
			type="button"
			variant="ghost"
			size="icon"
			class="absolute right-0 top-0 h-9 w-9 hover:bg-transparent"
			:disabled="props.disabled"
			:aria-label="toggleLabel"
			@click="visible = !visible"
		>
			<EyeOff
				v-if="visible"
				class="h-4 w-4 text-muted-foreground"
			/>
			<Eye
				v-else
				class="h-4 w-4 text-muted-foreground"
			/>
		</Button>
	</div>
</template>
