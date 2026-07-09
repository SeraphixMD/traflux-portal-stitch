import { ComponentService } from '@/api/generated'
import type { portal_site_rest_security_account_access_listOutput } from '@/api/generated'

export type AccessRequest = NonNullable<portal_site_rest_security_account_access_listOutput['results']>[number]

export type AccessRequestFilters = {
	q?: string
	confirmedByEmail?: string
	pendingOnly?: boolean
}

export async function fetchAccessRequests(
	params: { limit: number; offset: number; orderBy: string[] },
	filters: AccessRequestFilters,
) {
	const output = await ComponentService.portalSiteRestSecurityAccountAccessList(
		params.limit,
		params.offset,
		params.orderBy,
		filters.q || undefined,
		filters.confirmedByEmail || undefined,
		filters.pendingOnly || undefined,
	)

	return { results: output?.results ?? [], page: output?.page }
}

export function confirmAccessRequest(requestId: string) {
	return ComponentService.portalSiteRestSecurityAccountAccessConfirm(requestId)
}

export function denyAccessRequest(requestId: string) {
	return ComponentService.portalSiteRestSecurityAccountAccessDeny(requestId)
}
