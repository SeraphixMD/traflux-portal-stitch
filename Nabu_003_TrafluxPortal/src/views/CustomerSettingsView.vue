<script setup lang="ts">
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { AsyncSection, useAsync, useEditableForm, useToastStore, type AsyncStatus } from '@cubitec/nabu-core'
import {
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	Switch,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@cubitec/nabu-ui'

import {
	fetchCustomerConfiguration,
	fetchPlanGroups,
	updateCustomerConfiguration,
	type CustomerConfiguration,
} from '@/api/customerSettings'
import { useSessionStore } from '@/stores/session'

const { t } = useI18n()
const session = useSessionStore()
const toastStore = useToastStore()

// The configuration GET lazily creates the row keyed on the context, so it must
// only ever run for a customer context (the project context 500s).
const isCustomerContext = computed(() => session.activeContext?.componentName === 'customer')

const planGroups = useAsync(fetchPlanGroups, { immediate: true })

const sortedPlanGroups = computed(() =>
	[...(planGroups.data.value ?? [])].sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0)),
)

const form = useEditableForm<CustomerConfiguration>({
	load: () => fetchCustomerConfiguration(session.activeContextId!),
	save: (configuration) => updateCustomerConfiguration(session.activeContextId!, configuration),
})

if (isCustomerContext.value) {
	void form.reload()
}

watch(() => session.activeContextId, () => {
	// Clear the previous customer's configuration synchronously: stale data must
	// never render (or be editable/savable) under the new context.
	form.cancel()
	form.data.value = null
	if (isCustomerContext.value) {
		void form.reload()
	}
})

const status = computed<AsyncStatus>(() => {
	if (form.error.value || planGroups.error.value) {
		return 'error'
	}
	if (form.isLoading.value) {
		return 'loading'
	}
	if (form.data.value && planGroups.data.value) {
		return sortedPlanGroups.value.length ? 'success' : 'empty'
	}
	return 'loading'
})

function isEnabled(planGroupId: string) {
	const source = form.isEditing.value ? form.draft.value : form.data.value
	return (source?.planGroupIds ?? []).includes(planGroupId)
}

function setEnabled(planGroupId: string, enabled: boolean) {
	if (!form.draft.value) {
		return
	}
	const ids = new Set(form.draft.value.planGroupIds ?? [])
	if (enabled) {
		ids.add(planGroupId)
	}
	else {
		ids.delete(planGroupId)
	}
	form.draft.value.planGroupIds = [...ids]
}

async function onSave() {
	await form.submit()
	if (form.error.value) {
		toastStore.reportError(form.error.value)
		return
	}
	toastStore.push({ message: t('customerSettings.saved'), variant: 'success' })
}

function retry() {
	if (planGroups.error.value) {
		void planGroups.execute()
	}
	if (form.error.value) {
		void form.reload()
	}
}
</script>

<template>
	<div class="space-y-6">
		<template v-if="isCustomerContext">
			<!-- only offer Edit when there is a rendered form to edit; keep
			     Save/Cancel through a failed save (status flips to error) -->
			<Teleport defer to="#page-header-actions">
				<template v-if="status === 'success' || form.isEditing.value">
					<template v-if="form.isEditing.value">
						<Button
							type="button"
							variant="outline"
							:disabled="form.isSaving.value"
							data-testid="settings-cancel"
							@click="form.cancel()"
						>
							{{ t('customerSettings.cancel') }}
						</Button>
						<Button type="button" :loading="form.isSaving.value" data-testid="settings-save" @click="onSave">
							{{ t('customerSettings.save') }}
						</Button>
					</template>
					<Button
						v-else
						type="button"
						data-testid="settings-edit"
						@click="form.startEdit()"
					>
						{{ t('customerSettings.edit') }}
					</Button>
				</template>
			</Teleport>

			<Card>
				<CardHeader>
					<CardTitle>{{ t('customerSettings.planGroups') }}</CardTitle>
				</CardHeader>
				<CardContent>
					<AsyncSection :status="status" :empty-text="t('customerSettings.empty')" @retry="retry">
						<Table container-class="rounded-md border bg-background">
							<TableHeader>
								<TableRow>
									<TableHead>{{ t('customerSettings.columns.title') }}</TableHead>
									<TableHead class="text-right">{{ t('customerSettings.columns.enabled') }}</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								<TableRow v-for="planGroup in sortedPlanGroups" :key="planGroup.id" data-testid="plan-group-row">
									<TableCell>{{ planGroup.title ?? planGroup.name }}</TableCell>
									<TableCell class="text-right">
										<Switch
											:model-value="isEnabled(planGroup.id)"
											:disabled="!form.isEditing.value"
											:aria-label="planGroup.title ?? planGroup.name"
											data-testid="plan-group-switch"
											@update:model-value="(value: boolean) => setEnabled(planGroup.id, value)"
										/>
									</TableCell>
								</TableRow>
							</TableBody>
						</Table>
					</AsyncSection>
				</CardContent>
			</Card>
		</template>

		<p v-else class="text-muted-foreground">{{ t('customerSettings.customerContextOnly') }}</p>
	</div>
</template>
