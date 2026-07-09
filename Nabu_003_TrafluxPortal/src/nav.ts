import { Building2, CalendarDays, ClipboardCheck, FileText, LayoutDashboard, Layers, ReceiptText, Settings, Users } from '@lucide/vue'
import type { NavSection } from '@cubitec/nabu-core'

import { useSessionStore } from '@/stores/session'

// Legacy skeleton menu rules: Customers for project/group contexts, Groups for
// the project context only, Settings only for customer contexts (the settings
// endpoint breaks on any other context type).
const contextType = () => useSessionStore().activeContext?.componentName ?? ''

export const nav: NavSection[] = [
	{
		id: 'main',
		items: [
			{ label: 'nav.dashboard', to: '/dashboard', icon: LayoutDashboard },
			{ label: 'nav.invoices', to: '/invoices', icon: ReceiptText },
			{ label: 'nav.planning', to: '/planning', icon: CalendarDays },
			{ label: 'nav.reports', to: '/reports', icon: FileText, can: 'report.list' },
			{
				label: 'nav.customers',
				to: '/customers',
				icon: Building2,
				visible: () => ['project', 'customerGroup'].includes(contextType()),
			},
			{
				label: 'nav.customerGroups',
				to: '/customer-groups',
				icon: Layers,
				visible: () => contextType() === 'project',
			},
			{
				label: 'nav.customerSettings',
				to: '/customer-settings',
				icon: Settings,
				visible: () => contextType() === 'customer',
			},
			{
				label: 'nav.users',
				to: '/users',
				icon: Users,
				can: 'account.list',
			},
			{
				label: 'nav.accessRequests',
				to: '/access-requests',
				icon: ClipboardCheck,
				can: 'accessRequest.list',
			},
		],
	},
]
