import { ComponentService } from '@/api/generated'
import type {
	portal_site_rest_report_request_createInput,
	portal_site_rest_report_request_listOutput,
} from '@/api/generated'
import { useSessionStore } from '@/stores/session'

export type ReportRequest = NonNullable<portal_site_rest_report_request_listOutput['results']>[number]
export type CreateReportInput = portal_site_rest_report_request_createInput

export type ReportFilters = {
	/** ISO date (yyyy-MM-dd); converted to the xmlschema dateTime the backend expects. */
	from?: string
	until?: string
	customerId?: string
	customerGroupId?: string
	requestStatusId?: string
	reportTypeId?: string
}

// The REST layer unmarshals date params as xmlschema dateTime — a bare date is a 500.
const startOfDay = (date?: string) => (date ? `${date}T00:00:00` : undefined)
const endOfDay = (date?: string) => (date ? `${date}T23:59:59` : undefined)

// Adapter between useServerList ({results, page}) and the report-request list output.
export async function fetchReports(
	params: { limit: number; offset: number; orderBy: string[] },
	filters: ReportFilters,
	contextId?: string,
) {
	const session = useSessionStore()
	const context = contextId ?? session.activeContextId
	if (!context) {
		return { results: [] as ReportRequest[] }
	}

	const output = await ComponentService.portalSiteRestReportRequestList(
		context,
		params.limit,
		params.offset,
		startOfDay(filters.from),
		endOfDay(filters.until),
		filters.customerId,
		filters.customerGroupId,
		undefined, // transportTypeId
		filters.requestStatusId,
		params.orderBy,
		filters.reportTypeId,
	)

	return { results: output.results ?? [], page: output.page }
}

export async function createReport(input: CreateReportInput, contextId?: string) {
	const session = useSessionStore()
	const context = contextId ?? session.activeContextId
	if (!context) throw new Error('No active context')
	return ComponentService.portalSiteRestReportRequestCreate(context, input)
}

export async function deleteReport(reportRequestId: string, contextId?: string) {
	const session = useSessionStore()
	const context = contextId ?? session.activeContextId
	if (!context) throw new Error('No active context')
	return ComponentService.portalSiteRestReportRequestDelete(reportRequestId, context)
}
