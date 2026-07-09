import { ComponentService } from '@/api/generated'
import type { portal_site_rest_invoice_listOutput } from '@/api/generated'
import { useSessionStore } from '@/stores/session'

export type Invoice = NonNullable<portal_site_rest_invoice_listOutput['invoices']>[number]

export type InvoiceFilters = {
	documentNumber?: number
	/** ISO date (yyyy-MM-dd), converted to the xmlschema dateTime the backend expects. */
	documentDateFrom?: string
	documentDateUntil?: string
	dueDateFrom?: string
	dueDateUntil?: string
	overdue?: boolean
	invoiceStateId?: string[]
}

// The REST layer unmarshals date params as xmlschema dateTime — a bare date is a 500.
const startOfDay = (date?: string) => (date ? `${date}T00:00:00` : undefined)
const endOfDay = (date?: string) => (date ? `${date}T23:59:59` : undefined)

// Adapter between useServerList ({results, page}) and the domain-shaped list output
// ({invoices, page}) — see EVALUATION.md E9.
export async function fetchInvoices(
	params: { limit: number; offset: number; orderBy: string[] },
	filters: InvoiceFilters,
	contextId?: string,
) {
	const session = useSessionStore()
	const context = contextId ?? session.activeContextId
	if (!context) {
		return { results: [] }
	}

	const output = await ComponentService.portalSiteRestInvoiceList(
		context,
		params.limit,
		params.orderBy,
		params.offset,
		undefined, // customerIds
		filters.documentNumber,
		startOfDay(filters.documentDateFrom),
		endOfDay(filters.documentDateUntil),
		undefined, // customerGroupIds
		undefined, // customerCodes
		filters.overdue,
		filters.invoiceStateId,
		endOfDay(filters.dueDateUntil),
		startOfDay(filters.dueDateFrom),
	)

	return { results: output.invoices ?? [], page: output.page }
}
