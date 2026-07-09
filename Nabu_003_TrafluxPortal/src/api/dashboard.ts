import { ComponentService } from '@/api/generated'
import type { portal_site_rest_container_listOutputEntry } from '@/api/generated'
import { useSessionStore } from '@/stores/session'
import type { EnumerationSource } from '@cubitec/nabu-core'

export type WasteMetric = {
	monthPeriod: string
	totalWeight: number
	missionCount: number
}

export type WasteDistribution = {
	missionCount: number
	totalWeight: number
	transportTypeId: string
}

export type InvoiceSummary = {
	total: number | null
	totalOverdue: number | null
}

export type TransportType = {
	id: string
	name: string
	title: string
}

export type Container = portal_site_rest_container_listOutputEntry


export async function fetchTransportTypes(ids?: string[]): Promise<TransportType[]> {
	const output = await ComponentService.portalSiteRestTransportTypeList(
		undefined,
		undefined,
		ids,
	)
	return output.transportTypes ?? []
}

function defaultDateRange(): { startDate: string; endDate: string } {
	const now = new Date()
	const yearAgo = new Date(now)
	yearAgo.setFullYear(yearAgo.getFullYear() - 1)
	return {
		startDate: `${yearAgo.getFullYear()}-${String(yearAgo.getMonth() + 1).padStart(2, '0')}-01T00:00:00`,
		endDate: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}T23:59:59`,
	}
}

export async function fetchWasteMetrics(start?: string, end?: string) {
	const session = useSessionStore()
	if (!session.activeContextId) return []
	const { startDate, endDate } = defaultDateRange()
	const output = await ComponentService.portalSiteRestWasteMetricsGet(
		session.activeContextId,
		start ? `${start}T00:00:00` : startDate,
		end ? `${end}T23:59:59` : endDate,
	)
	return output.results ?? []
}

export async function fetchWasteDistribution(start?: string, end?: string) {
	const session = useSessionStore()
	if (!session.activeContextId) return []
	const { startDate, endDate } = defaultDateRange()
	const output = await ComponentService.portalSiteRestWasteDistributionMetricsGet(
		session.activeContextId,
		start ? `${start}T00:00:00` : startDate,
		end ? `${end}T23:59:59` : endDate,
	)
	return output.results ?? []
}

export async function fetchInvoiceSummary(): Promise<InvoiceSummary | null> {
	const session = useSessionStore()
	if (!session.activeContextId) return null
	return ComponentService.portalSiteRestInvoiceGetSummary(session.activeContextId)
}

export function fetchContainers(
	params: { limit: number; offset: number; orderBy: string[] },
	loadAddressId?: string,
) {
	const session = useSessionStore()
	if (!session.activeContextId) return Promise.resolve({ results: [] as Container[] })
	return ComponentService.portalSiteRestContainerList(
		session.activeContextId,
		params.limit,
		params.offset,
		undefined,
		undefined,
		loadAddressId ? [loadAddressId] : undefined,
	).then((output) => ({ results: output.containers ?? [], page: output.page }))
}

export type Branch = {
	id: string
	name: string
}

export async function fetchBranches(customerId: string): Promise<Branch[]> {
	const output = await ComponentService.portalSiteRestCustomerBranchList(customerId)
	return (output.results ?? []).map((b) => ({
		id: b.id!,
		name: b.name ?? b.id!,
	}))
}

// Server-side typeahead source for the branch filter. Customers can have
// thousands of branches, so we search + limit server-side instead of fetching
// the whole list.
export function branchSource(customerId: string): EnumerationSource {
	return {
		kind: 'operation',
		async fetch(q: string) {
			const output = await ComponentService.portalSiteRestCustomerBranchList(
				customerId,
				['name asc'],
				20,
				q || undefined,
			)
			return (output.results ?? []).map((b) => ({ id: b.id!, label: b.name ?? b.id! }))
		},
	}
}

export async function submitEmptying(reportMissionId: string, bulk: boolean) {
	const session = useSessionStore()
	if (!session.activeContextId) return
	await ComponentService.portalSiteRestContainerEmptyingSubmit(
		session.activeContextId,
		undefined,
		{ reportMissionId, bulk },
	)
}

export async function submitVacation(reportMissionId: string, from: number, to: number, bulk: boolean) {
	const session = useSessionStore()
	if (!session.activeContextId) return
	await ComponentService.portalSiteRestContainerVacationSubmit(
		session.activeContextId,
		undefined,
		{ reportMissionId, from, to, bulk },
	)
}

export type DashboardInvoice = {
	id: string
	documentNumber?: number
	documentDate: string
	dueDate: string
	customerName?: string
	amount?: number
	overdue?: boolean
	documentStoreId?: string
	journalCode?: string
}

export function fetchInvoices(params: { limit: number; offset: number; orderBy: string[] }) {
	const session = useSessionStore()
	if (!session.activeContextId) return Promise.resolve({ results: [] as DashboardInvoice[] })
	return ComponentService.portalSiteRestInvoiceList(
		session.activeContextId,
		params.limit,
		undefined,
		params.offset,
	).then((output) => ({
		results: (output.invoices ?? []).map((inv) => ({
			id: inv.id,
			documentNumber: inv.documentNumber,
			documentDate: inv.documentDate,
			dueDate: inv.dueDate,
			customerName: inv.customerName,
			amount: inv.amount,
			overdue: inv.overdue,
			documentStoreId: inv.documentStoreId,
			journalCode: inv.journalCode,
		})),
		page: output.page,
	}))
}

export async function fetchOverdueCount(): Promise<number> {
	const session = useSessionStore()
	if (!session.activeContextId) return 0
	const output = await ComponentService.portalSiteRestInvoiceList(
		session.activeContextId,
		1,
		undefined,
		undefined,
		undefined,
		undefined,
		undefined,
		undefined,
		undefined,
		undefined,
		true,
	)
	return output.page?.totalRowCount ?? 0
}

export async function fetchReportRequestCount(): Promise<number> {
	const session = useSessionStore()
	if (!session.activeContextId) return 0
	const output = await ComponentService.portalSiteRestReportRequestList(
		session.activeContextId,
		1,
		0,
	)
	return output.page?.totalRowCount ?? 0
}

export async function fetchReportMissionCount(): Promise<number> {
	const session = useSessionStore()
	if (!session.activeContextId) return 0
	const output = await ComponentService.portalSiteRestReportMissionList(
		session.activeContextId,
		1,
		0,
	)
	return output.page?.totalRowCount ?? 0
}
