import { ComponentService } from '@/api/generated'
import type {
	portal_site_rest_customer_collection_listOutputEntry,
	portal_site_rest_customer_legend_legendListEntry,
} from '@/api/generated'
import type { EnumerationSource } from '@cubitec/nabu-core'
import { useSessionStore } from '@/stores/session'

export type Collection = portal_site_rest_customer_collection_listOutputEntry
export type LegendEntry = portal_site_rest_customer_legend_legendListEntry

export type PlanningBranch = {
	id: string
	name: string
	address: string
}

// Ported from the legacy theme (planning.scss $event-colors). Keyed by the
// lowercased transport-type code (collection.transportType / legend.name).
export const EVENT_COLORS: Record<string, string> = {
	ab: '#f799ff',
	aba: '#ffccff',
	ag: '#D10F0F',
	agft: '#89c789',
	agr: '#33cc33',
	agro: '#fcc888',
	ags: '#88fcd0',
	ah: '#f77980',
	ahc: '#fc2b35',
	ahk: '#32fcaf',
	alv: '#f29b30',
	am: '#ff6666',
	amh: '#ff99ff',
	ap: '#ccffff',
	apmd: '#ffac99',
	ar: '#e5e5e5',
	ark: '#ccffff',
	aro: '#ffffcc',
	as: '#f9ccff',
	asb: '#ffdacc',
	az: '#a9a9cb',
	azk: '#ffcc80',
	g: '#ffb3b3',
	ga: '#ffff66',
	gft: '#b2fab4',
	kga: '#C4A484',
	mp: '#b2fab4',
	p: '#ECC15B',
	pl: '#d1d1e0',
	pmd: '#5FBBEA',
	r: '#AAAAAA',
	rein: '#ccebff',
	swill: '#70981B',
	vet: '#ffe5b4',
	other: '#464646',
}

export function eventColor(typeCode?: string): string {
	return EVENT_COLORS[(typeCode ?? '').toLowerCase()] ?? EVENT_COLORS.other
}

// Readable text colour for a given chip background (the brand palette mixes very
// light and very dark colours, so a single fixed text colour fails one or the other).
export function readableTextColor(hex: string): string {
	const m = /^#?([0-9a-f]{6})$/i.exec(hex)
	if (!m) return '#1f2937'
	const int = parseInt(m[1], 16)
	const r = (int >> 16) & 0xff
	const g = (int >> 8) & 0xff
	const b = int & 0xff
	// perceived luminance (ITU-R BT.601)
	const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
	return luminance > 0.6 ? '#1f2937' : '#ffffff'
}

// The REST layer unmarshals date params as xmlschema dateTime — a bare date is a 500.
const startOfDay = (date?: string) => (date ? `${date}T00:00:00` : undefined)
const endOfDay = (date?: string) => (date ? `${date}T23:59:59` : undefined)

export type CollectionFilters = {
	loadFrom?: string
	loadUntil?: string
	transportTypeIds?: string[]
	branchNr?: string
	year?: number
	aggregateToOther?: boolean
}

// The backend answers an empty collection list with 204 (no body); the client
// runtime resolves that to undefined despite the non-optional return type.
export async function fetchCollections(customerId: string, filters: CollectionFilters): Promise<Collection[]> {
	const output = await ComponentService.portalSiteRestCustomerCollectionList(
		customerId,
		startOfDay(filters.loadFrom),
		endOfDay(filters.loadUntil),
		filters.transportTypeIds?.length ? filters.transportTypeIds : undefined,
		filters.branchNr,
		filters.year,
		filters.aggregateToOther,
	)
	return output?.results ?? []
}

export async function fetchLegend(customerId: string): Promise<LegendEntry[]> {
	const output = await ComponentService.portalSiteRestCustomerLegendList(customerId)
	return output?.result ?? []
}

export async function fetchPlanningBranches(customerId: string): Promise<PlanningBranch[]> {
	const output = await ComponentService.portalSiteRestCustomerBranchList(customerId, ['name asc'])
	return (output?.results ?? []).map((b) => ({
		id: b.id!,
		name: b.name ?? b.id!,
		address: [b.street, b.city].filter(Boolean).join(', '),
	}))
}

// AsyncCombobox source for the customer-code typeahead (project/group contexts).
export function customerCodeSource(contextId: string): EnumerationSource {
	return {
		kind: 'operation',
		async fetch(q, ids) {
			const output = await ComponentService.portalSiteRestCustomerCustomerCodeList(
				contextId,
				20,
				0,
				['name asc'],
				ids?.length ? undefined : (q || undefined),
				ids?.length ? ids : undefined,
			)
			return (output?.customers ?? []).map((c) => {
				const name = c.name ?? c.customerCode ?? c.id
				return {
					id: c.id,
					label: c.customerCode ? `${name} (${c.customerCode})` : name,
				}
			})
		},
	}
}

export function customerContextId(): string | null {
	return useSessionStore().activeContextId
}
