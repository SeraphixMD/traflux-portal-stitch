import { ComponentService } from '@/api/generated'
import type {
	portal_site_rest_customer_configuration_getOutput,
	portal_site_rest_planGroup_listOutput,
} from '@/api/generated'

export type CustomerConfiguration = portal_site_rest_customer_configuration_getOutput
export type PlanGroup = NonNullable<portal_site_rest_planGroup_listOutput['results']>[number]

// The GET lazily creates the configuration row, so contextId MUST be a customer
// context — the project context makes the insert hit a foreign key violation (500).
export function fetchCustomerConfiguration(contextId: string): Promise<CustomerConfiguration> {
	return ComponentService.portalSiteRestCustomerConfigurationGet(contextId)
}

// The PUT body is the configuration minus created/modified.
export async function updateCustomerConfiguration(
	contextId: string,
	configuration: CustomerConfiguration,
): Promise<void> {
	await ComponentService.portalSiteRestCustomerConfigurationUpdate(contextId, {
		id: configuration.id,
		customerId: configuration.customerId,
		planGroupIds: configuration.planGroupIds,
	})
}

export async function fetchPlanGroups(): Promise<PlanGroup[]> {
	const output = await ComponentService.portalSiteRestPlanGroupList()
	return output?.results ?? []
}
