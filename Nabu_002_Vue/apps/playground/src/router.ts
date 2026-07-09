import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore, useFeatureStore } from '@cubitec/nabu-core'

import ComponentsView from '@/views/ComponentsView.vue'
import DashboardView from '@/views/DashboardView.vue'
import LoginView from '@/views/LoginView.vue'
import PlaceholderView from '@/views/PlaceholderView.vue'

const routes: RouteRecordRaw[] = [
	{ path: '/', redirect: '/dashboard' },
	{ path: '/login', name: 'login', component: LoginView, meta: { layout: 'guest' } },
	{ path: '/dashboard', name: 'dashboard', component: DashboardView, meta: { requiresAuth: true } },
	{ path: '/components', name: 'components', component: ComponentsView, meta: { requiresAuth: true } },
	{ path: '/collections', name: 'collections', component: PlaceholderView, meta: { requiresAuth: true } },
	{ path: '/routes', name: 'routes', component: PlaceholderView, meta: { requiresAuth: true } },
	{ path: '/:pathMatch(.*)*', redirect: '/dashboard' },
]

export const router = createRouter({
	history: createWebHistory(),
	routes,
})

let appDataLoaded = false

router.beforeEach(async (to) => {
	const auth = useAuthStore()

	if (to.meta.layout === 'guest') {
		return true
	}

	if (to.meta.requiresAuth && !auth.isAuthenticated) {
		const restored = await auth.restore()
		if (!restored) {
			return { name: 'login' }
		}
	}

	if (auth.isAuthenticated && !appDataLoaded) {
		appDataLoaded = true
		await useFeatureStore().load().catch(() => {})
	}

	return true
})
