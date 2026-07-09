import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore, useFeatureStore } from '@cubitec/nabu-core'

import { useSessionStore } from '@/stores/session'
import DashboardView from '@/views/DashboardView.vue'
import CustomerDetailView from '@/views/customers/CustomerDetailView.vue'
import CustomerGroupDetailView from '@/views/customergroups/CustomerGroupDetailView.vue'
import CustomerGroupListView from '@/views/customergroups/CustomerGroupListView.vue'
import CustomerListView from '@/views/customers/CustomerListView.vue'
import AccessRequestListView from '@/views/accessrequests/AccessRequestListView.vue'
import CustomerSettingsView from '@/views/CustomerSettingsView.vue'
import UserListView from '@/views/users/UserListView.vue'
import ForgotPasswordView from '@/views/ForgotPasswordView.vue'
import InviteSetPasswordView from '@/views/InviteSetPasswordView.vue'
import InvoiceDetailView from '@/views/invoices/InvoiceDetailView.vue'
import InvoiceListView from '@/views/invoices/InvoiceListView.vue'
import PlanningView from '@/views/PlanningView.vue'
import ReportListView from '@/views/reports/ReportListView.vue'
import LoginView from '@/views/LoginView.vue'
import NoContextView from '@/views/NoContextView.vue'
import ProfileView from '@/views/ProfileView.vue'
import ResetPasswordView from '@/views/ResetPasswordView.vue'

const routes: RouteRecordRaw[] = [
	{ path: '/', redirect: '/dashboard' },
	{ path: '/dashboard', name: 'dashboard', component: DashboardView, meta: { requiresAuth: true, title: 'dashboard.title' } },
	{ path: '/login', name: 'login', component: LoginView, meta: { layout: 'guest' } },
	// guest paths match the legacy portal so the backend mail links keep working
	{ path: '/forgot-password', name: 'forgot-password', component: ForgotPasswordView, meta: { layout: 'guest' } },
	{ path: '/reset-password', name: 'reset-password', component: ResetPasswordView, meta: { layout: 'guest' } },
	{ path: '/invite/set-password', name: 'invite-set-password', component: InviteSetPasswordView, meta: { layout: 'guest' } },
	{ path: '/profile', name: 'profile', component: ProfileView, meta: { requiresAuth: true, title: 'profile.title' } },
	{ path: '/invoices', name: 'invoices', component: InvoiceListView, meta: { requiresAuth: true, title: 'invoices.title' } },
	{
		path: '/invoices/:invoiceId',
		name: 'invoice-detail',
		component: InvoiceDetailView,
		meta: {
			requiresAuth: true,
			title: 'invoiceDetail.notFoundTitle',
			breadcrumb: [{ label: 'invoices.title', to: '/invoices' }],
		},
	},
	{ path: '/customers', name: 'customers', component: CustomerListView, meta: { requiresAuth: true, title: 'customers.title' } },
	{
		path: '/customers/:customerId',
		name: 'customer-detail',
		component: CustomerDetailView,
		meta: {
			requiresAuth: true,
			title: 'customerDetail.title',
			breadcrumb: [{ label: 'customers.title', to: '/customers' }],
		},
	},
	{ path: '/customer-groups', name: 'customer-groups', component: CustomerGroupListView, meta: { requiresAuth: true, title: 'customerGroups.title' } },
	{
		path: '/customer-groups/:customerGroupId',
		name: 'customer-group-detail',
		component: CustomerGroupDetailView,
		meta: {
			requiresAuth: true,
			title: 'customerGroupDetail.title',
			breadcrumb: [{ label: 'customerGroups.title', to: '/customer-groups' }],
		},
	},
	{ path: '/planning', name: 'planning', component: PlanningView, meta: { requiresAuth: true, title: 'planning.title' } },
	{ path: '/reports', name: 'reports', component: ReportListView, meta: { requiresAuth: true, title: 'reports.title' } },
	{ path: '/customer-settings', name: 'customer-settings', component: CustomerSettingsView, meta: { requiresAuth: true, title: 'customerSettings.title' } },
	{ path: '/users', name: 'users', component: UserListView, meta: { requiresAuth: true, title: 'users.title' } },
	{ path: '/access-requests', name: 'access-requests', component: AccessRequestListView, meta: { requiresAuth: true, title: 'accessRequests.title' } },
	{ path: '/no-context', name: 'no-context', component: NoContextView, meta: { requiresAuth: true, title: 'noContext.title' } },
	{ path: '/:pathMatch(.*)*', redirect: '/' },
]

export const router = createRouter({
	history: createWebHistory(),
	routes,
})

router.beforeEach(async (to) => {
	const auth = useAuthStore()

	if (to.meta.layout === 'guest') {
		return true
	}

	if (to.meta.requiresAuth && !auth.isAuthenticated) {
		const restored = await auth.restore()
		if (!restored) {
			// remember the destination so deep links survive the login round-trip
			return { name: 'login', query: { redirect: to.fullPath } }
		}
	}

	if (auth.isAuthenticated) {
		const session = useSessionStore()

		if (!session.me) {
			await useFeatureStore().load().catch(() => {})
			await session.load().catch(() => {})
		}

		if (to.meta.requiresAuth && session.me && session.contexts.length === 0 && to.name !== 'no-context') {
			return { name: 'no-context' }
		}
	}

	return true
})
