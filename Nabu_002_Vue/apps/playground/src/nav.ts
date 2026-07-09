import type { NavSection } from '@cubitec/nabu-core'

// Config-driven sidebar — the same schema every consuming app declares.
export const nav: NavSection[] = [
	{
		id: 'main',
		items: [
			{ label: 'nav.dashboard', to: '/dashboard' },
			{ label: 'nav.components', to: '/components' },
			{ label: 'nav.collections', to: '/collections', feature: 'COLLECTION', can: { name: 'collection.list' } },
			{ label: 'nav.routes', to: '/routes', feature: 'ROUTE', can: { name: 'route.list' } },
		],
	},
	{
		id: 'secondary',
		items: [
			{ label: 'nav.hidden', to: '/hidden', feature: 'NON_EXISTENT_FEATURE' },
		],
	},
]
