import { ComponentService } from '@/api/generated'
import type {
	portal_site_rest_security_account_listOutput,
	portal_site_rest_security_role_listOutput,
} from '@/api/generated'
import { useSessionStore } from '@/stores/session'

export type User = NonNullable<portal_site_rest_security_account_listOutput['results']>[number]
export type UserMembership = NonNullable<User['memberships']>[number]
export type Role = NonNullable<portal_site_rest_security_role_listOutput['results']>[number]

export type UserFilters = {
	q?: string
}

export async function fetchUsers(
	params: { limit: number; offset: number; orderBy: string[] },
	filters: UserFilters,
	contextId?: string,
) {
	const session = useSessionStore()
	const context = contextId ?? session.activeContextId
	if (!context) {
		return { results: [] }
	}

	const output = await ComponentService.portalSiteRestSecurityAccountList(
		context,
		params.limit,
		params.offset,
		params.orderBy,
		filters.q || undefined,
		true, // addInherited
	)

	return { results: output?.results ?? [], page: output?.page }
}

export async function fetchRoles(contextId?: string): Promise<Role[]> {
	const session = useSessionStore()
	const context = contextId ?? session.activeContextId
	if (!context) {
		return []
	}

	const output = await ComponentService.portalSiteRestSecurityRoleList(context)
	return output?.results ?? []
}

export function inviteUser(email: string, contextId?: string) {
	const context = contextId ?? useSessionStore().activeContextId
	if (!context) throw new Error('No active context')
	return ComponentService.portalSiteRestSecurityContextInvite(email, context)
}

export function reinviteUser(email: string, contextId?: string) {
	const context = contextId ?? useSessionStore().activeContextId
	if (!context) throw new Error('No active context')
	return ComponentService.portalSiteRestSecurityContextReinvite(email, context)
}

export function uninviteUser(email: string, contextId?: string) {
	const context = contextId ?? useSessionStore().activeContextId
	if (!context) throw new Error('No active context')
	return ComponentService.portalSiteRestSecurityContextUninvite(email, context)
}

export function addUserRole(accountId: string, roleId: string, contextId?: string) {
	const context = contextId ?? useSessionStore().activeContextId
	if (!context) throw new Error('No active context')
	return ComponentService.portalSiteRestSecurityAccountRoleAdd(context, accountId, roleId)
}

export function removeUserRole(accountId: string, roleId: string, contextId?: string) {
	const context = contextId ?? useSessionStore().activeContextId
	if (!context) throw new Error('No active context')
	return ComponentService.portalSiteRestSecurityAccountRoleRemove(context, accountId, roleId)
}
