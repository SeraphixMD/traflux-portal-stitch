<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { watchDebounced } from '@vueuse/core'
import { useRouteQuery } from '@vueuse/router'
import { AsyncSection, useServerList, useToastStore } from '@cubitec/nabu-core'
import {
	Badge,
	Button,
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
	Switch,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@cubitec/nabu-ui'
import { Check, Mail, Shield, UserMinus, UserPlus } from '@lucide/vue'

import {
	addUserRole,
	fetchRoles,
	fetchUsers,
	inviteUser,
	reinviteUser,
	removeUserRole,
	uninviteUser,
	type Role,
	type User,
} from '@/api/users'
import { useSessionStore } from '@/stores/session'

const { t } = useI18n()
const session = useSessionStore()
const toastStore = useToastStore()

// --- List ---

const search = useRouteQuery<string>('q', '', { mode: 'replace' })
const offsetQuery = useRouteQuery<string | null>('offset', null, { mode: 'replace' })

const list = useServerList<User>((params) => fetchUsers(params, {
	q: search.value || undefined,
}), { pageSize: 20, orderBy: ['alias asc'] })

const initialOffset = Number(offsetQuery.value ?? 0)
void (initialOffset > 0 ? list.goToOffset(initialOffset) : list.refresh())

watch(list.offset, (offset) => {
	offsetQuery.value = offset > 0 ? String(offset) : null
})

watchDebounced(search, () => {
	void list.goToOffset(0)
}, { debounce: 400 })

watch(() => session.activeContextId, () => {
	void list.goToOffset(0)
	void loadRoles()
})

// --- Roles (loaded once per context) ---

const roles = ref<Role[]>([])

async function loadRoles() {
	try {
		roles.value = await fetchRoles()
	}
	catch {
		roles.value = []
	}
}

void loadRoles()

function roleName(roleId: string): string {
	return roles.value.find((r) => r.id === roleId)?.name ?? roleId
}

// --- Invite dialog ---

const inviteOpen = ref(false)
const inviteEmail = ref('')
const inviteBusy = ref(false)

async function submitInvite() {
	if (!inviteEmail.value.trim()) return
	inviteBusy.value = true
	try {
		await inviteUser(inviteEmail.value.trim())
		toastStore.push({ message: t('users.invite.success'), variant: 'success' })
		inviteOpen.value = false
		inviteEmail.value = ''
		void list.refresh()
	}
	catch (err) {
		toastStore.reportError(err)
	}
	finally {
		inviteBusy.value = false
	}
}

// --- Reinvite ---

const reinviteBusy = ref<string | null>(null)

async function doReinvite(user: User) {
	const email = user.email ?? user.alias
	reinviteBusy.value = user.id
	try {
		await reinviteUser(email)
		toastStore.push({ message: t('users.reinvite.success'), variant: 'success' })
	}
	catch (err) {
		toastStore.reportError(err)
	}
	finally {
		reinviteBusy.value = null
	}
}

// --- Uninvite dialog ---

const uninviteTarget = ref<User | null>(null)
const uninviteBusy = ref(false)

async function confirmUninvite() {
	if (!uninviteTarget.value) return
	const email = uninviteTarget.value.email ?? uninviteTarget.value.alias
	uninviteBusy.value = true
	try {
		await uninviteUser(email)
		toastStore.push({ message: t('users.uninvite.success'), variant: 'success' })
		uninviteTarget.value = null
		void list.refresh()
		void session.load().catch(() => {})
	}
	catch (err) {
		toastStore.reportError(err)
	}
	finally {
		uninviteBusy.value = false
	}
}

// --- Roles dialog ---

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
			await removeUserRole(rolesTarget.value.id, roleId)
			toastStore.push({ message: t('users.roles.removed'), variant: 'success' })
		}
		else {
			await addUserRole(rolesTarget.value.id, roleId)
			toastStore.push({ message: t('users.roles.added'), variant: 'success' })
		}
		await list.refresh()
		await session.load().catch(() => {})
	}
	catch (err) {
		toastStore.reportError(err)
	}
	finally {
		roleBusy.value = null
	}
}

// Sync the roles dialog target with updated list data after mutations.
watch(() => list.items.value, (items) => {
	if (rolesTarget.value) {
		rolesTarget.value = items.find((u) => u.id === rolesTarget.value!.id) ?? null
	}
})

function displayName(user: User) {
	if (user.givenName || user.familyName) {
		return [user.givenName, user.familyName].filter(Boolean).join(' ')
	}
	return user.alias
}
</script>

<template>
	<div class="flex h-full min-h-0 flex-col gap-4">
		<div class="flex flex-wrap items-center gap-4">
			<FormField :label="t('users.filters.search')" v-slot="{ id }">
				<Input :id="id" v-model="search" :placeholder="t('users.filters.searchPlaceholder')" class="w-64" />
			</FormField>
		</div>

		<Teleport defer to="#page-header-actions">
			<Button size="sm" data-testid="invite-button" @click="inviteOpen = true">
				<UserPlus class="size-4" />
				{{ t('users.actions.invite') }}
			</Button>
		</Teleport>

		<AsyncSection
			class="flex min-h-0 flex-1 flex-col gap-3"
			:status="list.status.value"
			:revalidating="list.isRevalidating.value"
			:empty-text="t('users.empty')"
			@retry="list.refresh"
		>
			<Table container-class="min-h-0 flex-1 rounded-md border bg-background">
				<TableHeader sticky>
					<TableRow>
						<SortableTableHead
							:label="t('users.columns.name')"
							field="alias"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
						<SortableTableHead
							:label="t('users.columns.email')"
							field="email"
							:order-by="list.orderBy.value"
							@sort="list.setOrderBy"
						/>
						<TableHead>{{ t('users.columns.roles') }}</TableHead>
						<TableHead>{{ t('users.columns.status') }}</TableHead>
						<TableHead class="w-28" />
					</TableRow>
				</TableHeader>
				<TableBody>
					<TableRow
						v-for="user in list.items.value"
						:key="user.id"
						data-testid="user-row"
					>
						<TableCell>
							{{ displayName(user) }}
							<Badge v-if="user.verified" variant="outline" class="ml-1 text-xs">{{ t('users.verified') }}</Badge>
						</TableCell>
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
						<TableCell>
							<Badge :variant="user.blockedSince ? 'destructive' : 'outline'">
								{{ user.blockedSince ? t('users.status.blocked') : t('users.status.active') }}
							</Badge>
						</TableCell>
						<TableCell class="text-right">
							<Button
								variant="ghost"
								size="icon-sm"
								:title="t('users.actions.manageRoles')"
								data-testid="manage-roles"
								@click="rolesTarget = user"
							>
								<Shield class="size-4" />
							</Button>
							<Button
								v-if="!user.verified"
								variant="ghost"
								size="icon-sm"
								:loading="reinviteBusy === user.id"
								:title="t('users.actions.reinvite')"
								data-testid="reinvite"
								@click="doReinvite(user)"
							>
								<Mail class="size-4" />
							</Button>
							<Button
								variant="ghost"
								size="icon-sm"
								:title="t('users.actions.uninvite')"
								data-testid="uninvite"
								@click="uninviteTarget = user"
							>
								<UserMinus class="size-4" />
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
						data-testid="invite-email"
						@keydown.enter="submitInvite"
					/>
				</FormField>
				<DialogFooter>
					<DialogClose as-child>
						<Button variant="outline">{{ t('users.invite.cancel') }}</Button>
					</DialogClose>
					<Button :loading="inviteBusy" data-testid="invite-submit" @click="submitInvite">
						{{ t('users.invite.submit') }}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>

		<!-- Uninvite confirmation dialog -->
		<Dialog :open="!!uninviteTarget" @update:open="(v) => { if (!v) uninviteTarget = null }">
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{{ t('users.uninvite.title') }}</DialogTitle>
					<DialogDescription>
						{{ t('users.uninvite.confirm', { name: uninviteTarget ? displayName(uninviteTarget) : '' }) }}
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<Button variant="outline" @click="uninviteTarget = null">{{ t('users.uninvite.cancel') }}</Button>
					<Button :loading="uninviteBusy" data-testid="uninvite-confirm" @click="confirmUninvite">
						{{ t('users.uninvite.submit') }}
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
						{{ rolesTarget ? displayName(rolesTarget) : '' }}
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
