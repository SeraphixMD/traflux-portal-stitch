<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { watchDebounced } from '@vueuse/core'
import { useRouteQuery } from '@vueuse/router'
import { AsyncSection, useServerList, useToastStore } from '@cubitec/nabu-core'
import {
	Badge,
	Button,
	CheckboxField,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	FormField,
	Input,
	PaginationBar,
	SortableTableHead,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@cubitec/nabu-ui'
import { Check, X } from '@lucide/vue'

import {
	confirmAccessRequest,
	denyAccessRequest,
	fetchAccessRequests,
	type AccessRequest,
} from '@/api/accessRequests'

const { t, d } = useI18n()
const toastStore = useToastStore()

const search = useRouteQuery<string>('q', '', { mode: 'replace' })
const confirmedByEmail = useRouteQuery<string>('confirmedBy', '', { mode: 'replace' })
const pendingOnly = useRouteQuery<string>('pending', '', { mode: 'replace' })
const offsetQuery = useRouteQuery<string | null>('offset', null, { mode: 'replace' })

const list = useServerList<AccessRequest>((params) => fetchAccessRequests(params, {
	q: search.value || undefined,
	confirmedByEmail: confirmedByEmail.value || undefined,
	pendingOnly: pendingOnly.value === 'true' || undefined,
}), { pageSize: 20, orderBy: ['created desc'] })

const initialOffset = Number(offsetQuery.value ?? 0)
void (initialOffset > 0 ? list.goToOffset(initialOffset) : list.refresh())

watch(list.offset, (offset) => {
	offsetQuery.value = offset > 0 ? String(offset) : null
})

watchDebounced(search, () => {
	void list.goToOffset(0)
}, { debounce: 400 })

watchDebounced(confirmedByEmail, () => {
	void list.goToOffset(0)
}, { debounce: 400 })

watch(pendingOnly, () => {
	void list.goToOffset(0)
})

// Confirmation dialog state
const confirmTarget = ref<AccessRequest | null>(null)
const confirmAction = ref<'confirm' | 'deny'>('confirm')
const actionBusy = ref<string | null>(null)

function askConfirm(request: AccessRequest) {
	confirmTarget.value = request
	confirmAction.value = 'confirm'
}

function askDeny(request: AccessRequest) {
	confirmTarget.value = request
	confirmAction.value = 'deny'
}

async function executeAction() {
	if (!confirmTarget.value) return
	const request = confirmTarget.value
	const action = confirmAction.value
	actionBusy.value = request.id
	confirmTarget.value = null
	try {
		if (action === 'confirm') {
			await confirmAccessRequest(request.id)
			toastStore.push({ message: t('accessRequests.toasts.confirmed'), variant: 'success' })
		}
		else {
			await denyAccessRequest(request.id)
			toastStore.push({ message: t('accessRequests.toasts.denied'), variant: 'success' })
		}
		void list.refresh()
	}
	catch (err) {
		toastStore.reportError(err)
	}
	finally {
		actionBusy.value = null
	}
}

function isPending(r: AccessRequest) {
	return !r.confirmed
}

function statusVariant(r: AccessRequest): 'outline' | 'secondary' | 'destructive' {
	if (!r.confirmed) return 'outline'
	return r.status ? 'secondary' : 'destructive'
}

function statusLabel(r: AccessRequest): string {
	if (!r.confirmed) return t('accessRequests.status.pending')
	return r.status ? t('accessRequests.status.confirmed') : t('accessRequests.status.denied')
}
</script>

<template>
	<div class="flex h-full min-h-0 flex-col gap-4">
		<div class="flex flex-wrap items-center gap-4">
			<FormField :label="t('accessRequests.filters.search')" v-slot="{ id }">
				<Input :id="id" v-model="search" :placeholder="t('accessRequests.filters.searchPlaceholder')" class="w-64" />
			</FormField>
			<FormField :label="t('accessRequests.filters.confirmedByEmail')" v-slot="{ id }">
				<Input :id="id" v-model="confirmedByEmail" :placeholder="t('accessRequests.filters.confirmedByEmailPlaceholder')" class="w-64" />
			</FormField>
			<CheckboxField
				:label="t('accessRequests.filters.pendingOnly')"
				:model-value="pendingOnly === 'true'"
				@update:model-value="pendingOnly = $event ? 'true' : ''"
			/>
		</div>

		<AsyncSection
			class="flex min-h-0 flex-1 flex-col gap-3"
			:status="list.status.value"
			:revalidating="list.isRevalidating.value"
			:empty-text="t('accessRequests.empty')"
			@retry="list.refresh"
		>
			<Table container-class="min-h-0 flex-1 rounded-md border bg-background">
				<TableHeader sticky>
					<TableRow>
						<SortableTableHead
							:label="t('accessRequests.columns.date')"
							field="created"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
						<SortableTableHead
							:label="t('accessRequests.columns.name')"
							field="lastName"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
						<SortableTableHead
							:label="t('accessRequests.columns.email')"
							field="email"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
						<SortableTableHead
							:label="t('accessRequests.columns.clientNumber')"
							field="clientNumber"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
						<SortableTableHead
							:label="t('accessRequests.columns.clientName')"
							field="clientName"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
						<SortableTableHead
							:label="t('accessRequests.columns.lastInvoice')"
							field="lastInvoiceNumber"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
						<SortableTableHead
							:label="t('accessRequests.columns.status')"
							field="confirmed"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
						<TableHead>{{ t('accessRequests.columns.confirmedBy') }}</TableHead>
						<TableHead class="w-20" />
					</TableRow>
				</TableHeader>
				<TableBody>
					<TableRow
						v-for="request in list.items.value"
						:key="request.id"
						data-testid="access-request-row"
					>
						<TableCell class="tabular-nums">{{ d(new Date(request.created), 'clientDateTime') }}</TableCell>
						<TableCell>{{ request.firstName }} {{ request.lastName }}</TableCell>
						<TableCell>{{ request.email }}</TableCell>
						<TableCell class="tabular-nums">{{ request.clientNumber }}</TableCell>
						<TableCell>{{ request.clientName }}</TableCell>
						<TableCell class="tabular-nums">{{ request.lastInvoiceNumber }}</TableCell>
						<TableCell>
							<Badge :variant="statusVariant(request)">{{ statusLabel(request) }}</Badge>
						</TableCell>
						<TableCell>{{ request.confirmedByAccountEmail ?? '' }}</TableCell>
						<TableCell class="text-right">
							<Button
								variant="ghost"
								size="icon-sm"
								:class="!isPending(request) && 'invisible'"
								:loading="actionBusy === request.id"
								:title="t('accessRequests.actions.confirm')"
								data-testid="confirm-request"
								@click="askConfirm(request)"
							>
								<Check class="size-4" />
							</Button>
							<Button
								variant="ghost"
								size="icon-sm"
								:class="!isPending(request) && 'invisible'"
								:disabled="actionBusy === request.id"
								:title="t('accessRequests.actions.deny')"
								data-testid="deny-request"
								@click="askDeny(request)"
							>
								<X class="size-4" />
							</Button>
						</TableCell>
					</TableRow>
				</TableBody>
			</Table>

			<PaginationBar
				class="shrink-0"
				:has-previous="list.hasPrevious.value"
				:has-next="list.hasNext.value"
				:current="list.page.value?.current"
				:total="list.page.value?.total"
				:loading="list.isRevalidating.value"
				@previous="list.previous"
				@next="list.next"
			/>
		</AsyncSection>

		<!-- Confirm/Deny confirmation dialog -->
		<Dialog :open="!!confirmTarget" @update:open="(v) => { if (!v) confirmTarget = null }">
			<DialogContent>
				<DialogHeader>
					<DialogTitle>
						{{ confirmAction === 'confirm' ? t('accessRequests.actions.confirm') : t('accessRequests.actions.deny') }}
					</DialogTitle>
					<DialogDescription>
						{{ t('accessRequests.confirmDialog', {
							action: confirmAction === 'confirm' ? t('accessRequests.actions.confirm').toLowerCase() : t('accessRequests.actions.deny').toLowerCase(),
							name: confirmTarget ? `${confirmTarget.firstName} ${confirmTarget.lastName}` : '',
						}) }}
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<Button variant="outline" @click="confirmTarget = null">{{ t('accessRequests.cancel') }}</Button>
					<Button
						:variant="confirmAction === 'deny' ? 'destructive' : 'default'"
						@click="executeAction"
					>
						{{ confirmAction === 'confirm' ? t('accessRequests.actions.confirm') : t('accessRequests.actions.deny') }}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	</div>
</template>
