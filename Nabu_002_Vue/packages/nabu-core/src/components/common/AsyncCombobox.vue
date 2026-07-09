<script setup lang="ts">
import { getActivePinia } from 'pinia'
import { computed, onMounted, ref, watch, type HTMLAttributes } from 'vue'
import { Loader2, X } from '@lucide/vue'
import {
	PopoverContent,
	PopoverPortal,
	PopoverRoot,
	PopoverTrigger,
} from 'reka-ui'
import { useI18n } from 'vue-i18n'

import { Button } from '@cubitec/nabu-ui'
import { Input } from '@cubitec/nabu-ui'
import { useMasterdataEnumerationRefresh } from '@/composables/masterdataFilterSource'
import { type EnumerationSource, useEnumeration } from '@/composables/useEnumeration'
import { useMasterdataStore } from '@/stores/masterdata'
import { cn } from '@cubitec/nabu-ui'

const modelValue = defineModel<string | string[] | null>({ default: null })

const props = withDefaults(defineProps<{
	source: EnumerationSource
	multiple?: boolean
	placeholder?: string
	class?: HTMLAttributes['class']
	disabled?: boolean
}>(), {
	multiple: false,
})

const { t } = useI18n()
const { options, loading, search, resolveLabels, labelFor } = useEnumeration(props.source)
const refreshOnMasterdata = useMasterdataEnumerationRefresh((q) => search(q))
const masterdataStore = getActivePinia() ? useMasterdataStore() : null

const open = ref(false)
const query = ref('')

const selectedIds = computed<string[]>(() => {
	if (props.multiple) {
		return Array.isArray(modelValue.value) ? modelValue.value : []
	}

	if (typeof modelValue.value === 'string' && modelValue.value) {
		return [modelValue.value]
	}

	return []
})

const triggerLabel = computed(() => {
	if (props.multiple) {
		return props.placeholder ?? t('form.selectPlaceholder')
	}

	const id = selectedIds.value[0]
	if (!id) {
		return props.placeholder ?? t('form.selectPlaceholder')
	}

	return labelFor(id)
})

function isSelected(value: string): boolean {
	return selectedIds.value.includes(value)
}

function selectOption(value: string): void {
	if (props.multiple) {
		const current = Array.isArray(modelValue.value) ? [...modelValue.value] : []
		const index = current.indexOf(value)
		if (index >= 0) {
			current.splice(index, 1)
		}
		else {
			current.push(value)
		}
		modelValue.value = current
	}
	else {
		modelValue.value = value
		open.value = false
		query.value = ''
	}
}

function removeTag(value: string): void {
	if (!props.multiple || !Array.isArray(modelValue.value)) {
		return
	}

	modelValue.value = modelValue.value.filter((id) => id !== value)
}

function clearSelection(): void {
	modelValue.value = props.multiple ? [] : null
}

watch(query, (value) => {
	if (open.value) {
		search(value)
	}
})

watch(open, (isOpen) => {
	if (isOpen) {
		search(query.value)
	}
})

watch(selectedIds, (ids) => {
	if (ids.length > 0) {
		void resolveLabels(ids)
	}
}, { immediate: true })

if (masterdataStore) {
	watch(() => masterdataStore.version, () => {
		refreshOnMasterdata()
	})
}

onMounted(() => {
	if (selectedIds.value.length > 0) {
		void resolveLabels(selectedIds.value)
	}

	search('')
})

defineExpose({
	selectOption,
	options,
})
</script>

<template>
	<PopoverRoot v-model:open="open">
		<PopoverTrigger as-child>
			<Button
				variant="outline"
				role="combobox"
				:aria-expanded="open"
				:disabled="props.disabled"
				:class="cn(
					'min-h-9 h-auto w-full justify-between px-3 py-2 font-normal',
					props.class,
				)"
			>
				<div class="flex flex-1 flex-wrap items-center gap-1 text-left">
					<template v-if="props.multiple && selectedIds.length > 0">
						<span
							v-for="id in selectedIds"
							:key="id"
							class="inline-flex items-center gap-1 rounded-md border bg-muted px-2 py-0.5 text-xs"
						>
							{{ labelFor(id) }}
							<button
								type="button"
								class="rounded-sm hover:bg-accent"
								:aria-label="t('form.clear')"
								@click.stop="removeTag(id)"
							>
								<X class="h-3 w-3" />
							</button>
						</span>
					</template>
					<span
						v-else
						:class="!modelValue && 'text-muted-foreground'"
					>
						{{ triggerLabel }}
					</span>
				</div>
			</Button>
		</PopoverTrigger>
		<PopoverPortal>
			<PopoverContent
				class="z-50 w-[var(--radix-popover-trigger-width)] rounded-md border bg-popover p-2 text-popover-foreground shadow-md outline-none"
				align="start"
			>
				<div class="space-y-2">
					<Input
						v-model="query"
						:placeholder="t('form.search')"
						class="h-8"
					/>
					<div
						v-if="loading"
						class="flex items-center justify-center py-4 text-muted-foreground"
					>
						<Loader2 class="h-4 w-4 animate-spin" />
					</div>
					<ul
						v-else-if="options.length > 0"
						class="max-h-60 overflow-auto"
						role="listbox"
					>
						<template
							v-for="(option, index) in options"
							:key="option.kind === 'divider' ? `divider-${index}` : option.value"
						>
							<li
								v-if="option.kind === 'divider'"
								role="presentation"
								class="list-none px-1 py-2"
							>
								<div
									class="flex items-center gap-2"
									role="separator"
									:aria-label="option.label || undefined"
								>
									<div class="h-px flex-1 bg-border" />
									<span
										v-if="option.label"
										class="shrink-0 text-[0.65rem] font-semibold uppercase tracking-wide text-muted-foreground"
									>
										{{ option.label }}
									</span>
									<div class="h-px flex-1 bg-border" />
								</div>
							</li>
							<li
								v-else
								role="option"
								:aria-selected="isSelected(option.value)"
								:data-testid="`combobox-option-${option.value}`"
							>
								<button
									type="button"
									class="flex w-full cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
									:class="isSelected(option.value) && 'bg-accent'"
									@click="selectOption(option.value)"
								>
									{{ option.label }}
								</button>
							</li>
						</template>
					</ul>
					<p
						v-else
						class="py-4 text-center text-sm text-muted-foreground"
					>
						{{ t('form.noResults') }}
					</p>
					<Button
						v-if="selectedIds.length > 0"
						variant="ghost"
						size="sm"
						class="w-full"
						@click="clearSelection"
					>
						{{ t('form.clear') }}
					</Button>
				</div>
			</PopoverContent>
		</PopoverPortal>
	</PopoverRoot>
</template>
