<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { AsyncSection, useAsync, usePageTitle, useServerList, useToastStore } from '@cubitec/nabu-core'
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	DetailField,
	DetailSection,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	FormField,
	Input,
	PaginationBar,
	SortableTableHead,
	StatusTag,
	Switch,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
	formatDate,
} from '@cubitec/nabu-ui'
import { Check, Download, Mail, Shield, UserPlus } from '@lucide/vue'

import { fetchCustomerGroup } from '@/api/customerGroups'
import { fetchCustomers, type Customer } from '@/api/customers'
import { fetchInvoices, type Invoice } from '@/api/invoices'
import { downloadInvoice } from '@/api/download'
import {
	addUserRole,
	fetchRoles,
	fetchUsers,
	inviteUser,
	reinviteUser,
	removeUserRole,
	type Role,
	type User,
} from '@/api/users'
import { useSessionStore } from '@/stores/session'

const DOWNLOADABLE_JOURNAL_CODES = ['77bda093f6b24a0db20a117fa3a5bcd5', '5be515c2994f48be998ef5188418b9a0']

const { t, n } = useI18n()
const route = useRoute()
const router = useRouter()
const { setPageTitle } = usePageTitle()
const toastStore = useToastStore()
const session = useSessionStore()

const customerGroupId = route.params.customerGroupId as string

const group = useAsync(async () => {
	const record = await fetchCustomerGroup(customerGroupId)
	if (record) {
		setPageTitle(record.name ?? record.customerGroupCode)
	}
	return record ?? null
}, { immediate: true })

// Members
const members = useServerList<Customer>(
	(params) => fetchCustomers(params, {}, customerGroupId),
	{ pageSize: 20, orderBy: ['name asc'] },
)
void members.refresh()

function openCustomer(customer: Customer) {
	void router.push({ name: 'customer-detail', params: { customerId: customer.id } })
}

// Invoices
const invoices = useServerList<Invoice>(
	(params) => fetchInvoices(params, {}, customerGroupId),
	{ pageSize: 10, orderBy: ['documentDate desc'] },
)
void invoices.refresh()

function canDownloadInvoice(invoice: Invoice) {
	return !!invoice.documentStoreId && DOWNLOADABLE_JOURNAL_CODES.includes(invoice.journalCode ?? '')
}

const downloadingId = ref<string | null>(null)

async function onDownload(invoice: Invoice) {
	downloadingId.value = invoice.id
	try {
		await downloadInvoice(session.activeContextId!, invoice.id, invoice.documentNumber)
		toastStore.push({ message: t('invoices.downloadStarted'), variant: 'success' })
	}
	catch (error) {
		toastStore.reportError(error)
	}
	finally {
		downloadingId.value = null
	}
}

function openInvoice(invoice: Invoice) {
	void router.push({
		name: 'invoice-detail',
		params: { invoiceId: invoice.id },
		state: { invoice: JSON.parse(JSON.stringify(invoice)) },
	})
}

// Users
const users = useServerList<User>(
	(params) => fetchUsers(params, {}, customerGroupId),
	{ pageSize: 10, orderBy: ['alias asc'] },
)
void users.refresh()

const roles = ref<Role[]>([])
void fetchRoles(customerGroupId).then((r) => { roles.value = r }).catch(() => {})

function roleName(roleId: string) {
	return roles.value.find((r) => r.id === roleId)?.name ?? roleId
}

function userDisplayName(user: User) {
	if (user.givenName || user.familyName) {
		return [user.givenName, user.familyName].filter(Boolean).join(' ')
	}
	return user.alias
}

// Invite
const inviteOpen = ref(false)
const inviteEmail = ref('')
const inviteBusy = ref(false)

async function submitInvite() {
	if (!inviteEmail.value.trim()) return
	inviteBusy.value = true
	try {
		await inviteUser(inviteEmail.value.trim(), customerGroupId)
		toastStore.push({ message: t('users.invite.success'), variant: 'success' })
		inviteOpen.value = false
		inviteEmail.value = ''
		void users.refresh()
	}
	catch (err) {
		toastStore.reportError(err)
	}
	finally {
		inviteBusy.value = false
	}
}

// Reinvite
const reinviteBusy = ref<string | null>(null)

async function doReinvite(user: User) {
	reinviteBusy.value = user.id
	try {
		await reinviteUser(user.email ?? user.alias, customerGroupId)
		toastStore.push({ message: t('users.reinvite.success'), variant: 'success' })
	}
	catch (err) {
		toastStore.reportError(err)
	}
	finally {
		reinviteBusy.value = null
	}
}

// Role management
const rolesTarget = ref<User | null>(null)
const roleBusy = ref<string | null>(null)

const userMemberships = computed(() => rolesTarget.value?.memberships ?? [])

function hasRole(roleId: string) {
	return userMemberships.value.some((m) => m.roleId === roleId)
}

function isInherited(roleId: string) {
	return userMemberships.value.some((m) => m.roleId === roleId && m.inherited)
}

async function toggleRole(roleId: string) {
	if (!rolesTarget.value || isInherited(roleId) || roleBusy.value) return
	roleBusy.value = roleId
	try {
		if (hasRole(roleId)) {
			await removeUserRole(rolesTarget.value.id, roleId, customerGroupId)
			toastStore.push({ message: t('users.roles.removed'), variant: 'success' })
		}
		else {
			await addUserRole(rolesTarget.value.id, roleId, customerGroupId)
			toastStore.push({ message: t('users.roles.added'), variant: 'success' })
		}
		await users.refresh()
	}
	catch (err) {
		toastStore.reportError(err)
	}
	finally {
		roleBusy.value = null
	}
}

watch(() => users.items.value, (items) => {
	if (rolesTarget.value) {
		rolesTarget.value = items.find((u) => u.id === rolesTarget.value!.id) ?? null
	}
})
</script>

<template>
	<div v-if="group.status.value === 'empty'" class="space-y-6">
		<p class="text-muted-foreground">{{ t('customerGroupDetail.notFoundHint') }}</p>
		<Button variant="outline" @click="$router.push('/customer-groups')">
			{{ t('customerGroupDetail.backToList') }}
		</Button>
	</div>

	<div v-else class="space-y-6">
		<AsyncSection :status="group.status.value" @retry="group.execute">
			<DetailSection v-if="group.data.value" :title="t('customerGroupDetail.section')">
				<DetailField :label="t('customerGroups.columns.name')" :value="group.data.value.name" />
				<DetailField :label="t('customerGroups.columns.code')" :value="group.data.value.customerGroupCode" />
				<DetailField :label="t('customerGroupDetail.type')" :value="group.data.value.customerGroupType" />
			</DetailSection>
		</AsyncSection>

		<Card v-if="group.data.value">
			<CardHeader>
				<CardTitle>{{ t('customerGroupDetail.customers') }}</CardTitle>
			</CardHeader>
			<CardContent class="space-y-3">
				<AsyncSection
					:status="members.status.value"
					:revalidating="members.isRevalidating.value"
					:empty-text="t('customers.empty')"
					@retry="members.refresh"
				>
					<Table container-class="rounded-md border bg-background">
						<TableHeader>
							<TableRow>
								<SortableTableHead
									:label="t('customers.columns.name')"
									field="name"
									:order-by="members.orderBy.value"
									@sort="members.setOrderBy"
								/>
								<SortableTableHead
									:label="t('customers.columns.customerCode')"
									field="customerCode"
									:order-by="members.orderBy.value"
									@sort="members.setOrderBy"
								/>
							</TableRow>
						</TableHeader>
						<TableBody>
							<TableRow
								v-for="customer in members.items.value"
								:key="customer.id"
								class="cursor-pointer"
								data-testid="group-customer-row"
								@click="openCustomer(customer)"
							>
								<TableCell>{{ customer.name }}</TableCell>
								<TableCell class="tabular-nums">{{ customer.customerCode }}</TableCell>
							</TableRow>
						</TableBody>
					</Table>

					<PaginationBar
						:has-previous="members.hasPrevious.value"
						:has-next="members.hasNext.value"
						:current="members.page.value?.current"
						:total="members.page.value?.total"
						:loading="members.isRevalidating.value"
						@previous="members.previous"
						@next="members.next"
					/>
				</AsyncSection>
			</CardContent>
		</Card>

		<Card v-if="group.data.value">
			<CardHeader>
				<CardTitle>{{ t('customerGroupDetail.invoices') }}</CardTitle>
			</CardHeader>
			<CardContent class="space-y-3">
				<AsyncSection
					:status="invoices.status.value"
					:revalidating="invoices.isRevalidating.value"
					:empty-text="t('invoices.empty')"
					@retry="invoices.refresh"
				>
					<Table container-class="rounded-md border bg-background">
						<TableHeader>
							<TableRow>
								<SortableTableHead
									:label="t('invoices.columns.documentNumber')"
									field="documentNumber"
									:order-by="invoices.orderBy.value"
									@sort="invoices.setOrderBy"
								/>
								<SortableTableHead
									:label="t('invoices.columns.documentDate')"
									field="documentDate"
									:order-by="invoices.orderBy.value"
									@sort="invoices.setOrderBy"
								/>
								<SortableTableHead
									:label="t('invoices.columns.dueDate')"
									field="dueDate"
									:order-by="invoices.orderBy.value"
									@sort="invoices.setOrderBy"
								/>
								<SortableTableHead
									:label="t('invoices.columns.customer')"
									field="customerName"
									:order-by="invoices.orderBy.value"
									@sort="invoices.setOrderBy"
								/>
								<TableHead class="text-right">{{ t('invoices.columns.amount') }}</TableHead>
								<TableHead>{{ t('invoices.columns.status') }}</TableHead>
								<TableHead class="w-16" />
							</TableRow>
						</TableHeader>
						<TableBody>
							<TableRow
								v-for="invoice in invoices.items.value"
								:key="invoice.id"
								class="cursor-pointer"
								@click="openInvoice(invoice)"
							>
								<TableCell class="tabular-nums">
									{{ invoice.documentNumber }}
									<Badge v-if="invoice.journalCode === 'CN'" variant="outline" class="ml-1">
										{{ t('invoices.creditNote') }}
									</Badge>
								</TableCell>
								<TableCell class="tabular-nums">{{ formatDate(invoice.documentDate) }}</TableCell>
								<TableCell class="tabular-nums">{{ formatDate(invoice.dueDate) }}</TableCell>
								<TableCell>{{ invoice.customerName }}</TableCell>
								<TableCell class="text-right tabular-nums">{{ invoice.amount != null ? n(invoice.amount, 'localeCurrency') : '' }}</TableCell>
								<TableCell>
									<StatusTag v-if="invoice.overdue" :label="t('invoices.overdue')" variant="destructive" />
								</TableCell>
								<TableCell class="text-right">
									<Button
										v-if="canDownloadInvoice(invoice)"
										variant="ghost"
										size="icon-sm"
										:loading="downloadingId === invoice.id"
										:aria-label="t('invoices.download')"
										@click.stop="onDownload(invoice)"
									>
										<Download class="size-4" />
									</Button>
								</TableCell>
							</TableRow>
						</TableBody>
					</Table>

					<PaginationBar
						:has-previous="invoices.hasPrevious.value"
						:has-next="invoices.hasNext.value"
						:current="invoices.page.value?.current"
						:total="invoices.page.value?.total"
						:loading="invoices.isRevalidating.value"
						@previous="invoices.previous"
						@next="invoices.next"
					/>
				</AsyncSection>
			</CardContent>
		</Card>

		<Card v-if="group.data.value">
			<CardHeader class="flex flex-row items-center justify-between">
				<CardTitle>{{ t('customerGroupDetail.users') }}</CardTitle>
				<Button size="sm" @click="inviteOpen = true">
					<UserPlus class="size-4" />
					{{ t('users.actions.invite') }}
				</Button>
			</CardHeader>
			<CardContent class="space-y-3">
				<AsyncSection
					:status="users.status.value"
					:revalidating="users.isRevalidating.value"
					:empty-text="t('customerGroupDetail.noUsers')"
					@retry="users.refresh"
				>
					<Table container-class="rounded-md border bg-background">
						<TableHeader>
							<TableRow>
								<TableHead>{{ t('users.columns.name') }}</TableHead>
								<TableHead>{{ t('users.columns.email') }}</TableHead>
								<TableHead>{{ t('users.columns.roles') }}</TableHead>
								<TableHead class="w-20" />
							</TableRow>
						</TableHeader>
						<TableBody>
							<TableRow
								v-for="user in users.items.value"
								:key="user.id"
							>
								<TableCell>{{ userDisplayName(user) }}</TableCell>
								<TableCell>{{ user.email ?? user.alias }}</TableCell>
								<TableCell>
									<div class="flex flex-wrap gap-1">
										<Badge
											v-for="m in user.memberships"
											:key="m.id"
											:variant="m.inherited ? 'outline' : 'secondary'"
										>
											{{ roleName(m.roleId) }}
										</Badge>
									</div>
								</TableCell>
								<TableCell class="text-right">
									<Button
										variant="ghost"
										size="icon-sm"
										:title="t('users.actions.manageRoles')"
										@click="rolesTarget = user"
									>
										<Shield class="size-4" />
									</Button>
									<Button
										variant="ghost"
										size="icon-sm"
										:loading="reinviteBusy === user.id"
										:title="t('users.actions.reinvite')"
										@click="doReinvite(user)"
									>
										<Mail class="size-4" />
									</Button>
								</TableCell>
							</TableRow>
						</TableBody>
					</Table>

					<PaginationBar
						:has-previous="users.hasPrevious.value"
						:has-next="users.hasNext.value"
						:current="users.page.value?.current"
						:total="users.page.value?.total"
						:loading="users.isRevalidating.value"
						@previous="users.previous"
						@next="users.next"
					/>
				</AsyncSection>
			</CardContent>
		</Card>

		<!-- Invite dialog -->
		<Dialog v-model:open="inviteOpen">
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{{ t('users.invite.title') }}</DialogTitle>
					<DialogDescription>{{ t('users.invite.description') }}</DialogDescription>
				</DialogHeader>
				<FormField :label="t('users.invite.email')" v-slot="{ id }">
					<Input
						:id="id"
						v-model="inviteEmail"
						type="email"
						:placeholder="t('users.invite.emailPlaceholder')"
						@keydown.enter="submitInvite"
					/>
				</FormField>
				<DialogFooter>
					<DialogClose as-child>
						<Button variant="outline">{{ t('users.invite.cancel') }}</Button>
					</DialogClose>
					<Button :loading="inviteBusy" @click="submitInvite">
						{{ t('users.invite.submit') }}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>

		<!-- Manage roles dialog -->
		<Dialog :open="!!rolesTarget" @update:open="(v) => { if (!v) rolesTarget = null }">
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{{ t('users.roles.title') }}</DialogTitle>
					<DialogDescription>
						{{ rolesTarget ? userDisplayName(rolesTarget) : '' }}
					</DialogDescription>
				</DialogHeader>
				<div class="flex flex-col gap-3">
					<div
						v-for="role in roles"
						:key="role.id"
						class="flex items-center justify-between rounded-md border p-3"
					>
						<div>
							<div class="text-sm font-medium">{{ role.name }}</div>
							<div v-if="role.description" class="text-xs text-muted-foreground">{{ role.description }}</div>
							<Badge v-if="isInherited(role.id)" variant="outline" class="mt-1 text-xs">
								{{ t('users.roles.inherited') }}
							</Badge>
						</div>
						<Switch
							:model-value="hasRole(role.id)"
							:disabled="isInherited(role.id) || !!roleBusy"
							@update:model-value="toggleRole(role.id)"
						/>
					</div>
					<p v-if="roles.length === 0" class="text-sm text-muted-foreground">
						{{ t('users.roles.empty') }}
					</p>
				</div>
				<DialogFooter>
					<Button variant="outline" @click="rolesTarget = null">
						<Check class="size-4" />
						{{ t('users.roles.done') }}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	</div>
</template>
