import { ComponentService } from '@/api/generated'
import type { portal_site_rest_customergroup_listOutput } from '@/api/generated'
import { useSessionStore } from '@/stores/session'

export type CustomerGroup = NonNullable<portal_site_rest_customergroup_listOutput['customergroups']>[number]

export type CustomerGroupFilters = {
	/** Searches the group code only (server-side `customerGroupCode ilike`). */
	q?: string
}

export async function fetchCustomerGroups(
	params: { limit: number; offset: number; orderBy: string[] },
	filters: CustomerGroupFilters,
) {
	const session = useSessionStore()
	if (!session.activeContextId) {
		return { results: [] }
	}

	const output = await ComponentService.portalSiteRestCustomergroupList(
		session.activeContextId,
		params.limit,
		params.offset,
		params.orderBy,
		filters.q || undefined,
	)

	// 204 (no body) when the context is not the project — see EVALUATION.md.
	return { results: output?.customergroups ?? [], page: output?.page }
}

// 204 (resolved to undefined by the client runtime) when the id is unknown.
export function fetchCustomerGroup(customerGroupId: string): Promise<CustomerGroup | undefined> {
	return ComponentService.portalSiteRestCustomergroupGet(customerGroupId)
}
