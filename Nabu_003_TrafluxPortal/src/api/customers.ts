import { ComponentService } from '@/api/generated'
import type {
	portal_site_rest_customer_branch_listOutput,
	portal_site_rest_customer_collection_listOutput,
	portal_site_rest_customer_listOutput,
} from '@/api/generated'
import { useSessionStore } from '@/stores/session'

export type Customer = NonNullable<portal_site_rest_customer_listOutput['customers']>[number]
export type CustomerBranch = NonNullable<portal_site_rest_customer_branch_listOutput['results']>[number]
export type CustomerCollection = portal_site_rest_customer_collection_listOutput['results'][number]

export type CustomerFilters = {
	/** Free text search — the backend ORs over name, email and customerCode. */
	q?: string
}

// Adapter between useServerList ({results, page}) and the domain-shaped list
// output ({customers, page}) — see EVALUATION.md E9. The contextId override
// lets the group detail page list a group's members (context hierarchy:
// project > customer group > customer).
export async function fetchCustomers(
	params: { limit: number; offset: number; orderBy: string[] },
	filters: CustomerFilters,
	contextId?: string,
) {
	const session = useSessionStore()
	const context = contextId ?? session.activeContextId
	if (!context) {
		return { results: [] }
	}

	const output = await ComponentService.portalSiteRestCustomerList(
		context,
		params.limit,
		params.offset,
		params.orderBy,
		undefined, // ids
		filters.q || undefined,
	)

	// 204 (no body) for e.g. a zero-member group context — see EVALUATION.md.
	return { results: output?.customers ?? [], page: output?.page }
}

// 204 (resolved to undefined by the client runtime) when the id is unknown.
export function fetchCustomer(customerId: string): Promise<Customer | undefined> {
	return ComponentService.portalSiteRestCustomerGet(customerId)
}

export async function fetchCustomerBranches(customerId: string): Promise<CustomerBranch[]> {
	const output = await ComponentService.portalSiteRestCustomerBranchList(customerId)
	return output?.results ?? []
}

// The backend answers an empty collection list with 204 (no body); the client
// runtime resolves that to undefined despite the non-optional return type.
export async function fetchCustomerCollections(customerId: string): Promise<CustomerCollection[]> {
	const output = await ComponentService.portalSiteRestCustomerCollectionList(customerId)
	return output?.results ?? []
}
