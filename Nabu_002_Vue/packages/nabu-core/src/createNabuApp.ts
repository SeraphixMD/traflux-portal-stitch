import { createPinia, type Pinia } from 'pinia'
import { createApp, h, type App, type Component } from 'vue'

/** Minimal router surface — avoids duplicate vue-router type graphs across workspace packages. */
export type NabuRouter = {
	install: (app: App) => void
}

import { OpenAPI } from '@/client'
import NabuRoot from '@/NabuRoot.vue'
import { canDirective } from '@/directives/can'
import { featureDirective } from '@/directives/feature'
import { permissionContextKey } from '@/keys'
import type { BrandConfig, NavSection } from '@/layouts/types'
import type { PermissionContextResolver } from '@/keys'
import i18n, { mergeMessages, type AppMessages } from '@/plugins/i18n'
import { useAuthStore } from '@/stores/auth'
import { applyInitialLocale, type LocaleBootstrapOptions } from '@/bootstrap/locale'
import { useEnvironmentStore } from '@/stores/environment'
import { useMasterdataStore } from '@/stores/masterdata'
import { useTranslationStore } from '@/stores/translations'

export type NabuBootstrapContext = {
	app: App
	pinia: Pinia
	router: NabuRouter
}

export type CreateNabuAppOptions = {
	/** App router (with its own routes + guards). */
	router: NabuRouter
	/** App messages merged on top of the framework base messages, per locale. */
	messages?: AppMessages
	/** Sidebar navigation schema rendered by the config-driven AppLayout. */
	nav?: NavSection[]
	/** Brand lockup config (title key/literal + home target). */
	brand?: BrandConfig
	/** Optional sidebar footer component (context switcher / user / logout). */
	sidebarFooter?: Component | null
	/** Optional guest-layout platform name. */
	guestPlatformName?: string | null
	/** Classes for the div wrapping the routed view (AppLayout). Override to drop the default width cap. */
	contentClass?: string
	/** Supplies CMS context id for nav `v-can` checks (merged when `can.context` is omitted). */
	getPermissionContext?: PermissionContextResolver
	/** OpenAPI base URL. Default '' (same-origin, reverse-proxied). */
	baseUrl?: string
	/** Preload masterdata categories from `GET /environment` (default true). */
	preloadMasterdata?: boolean
	/** Override the root component (advanced). Defaults to NabuRoot. */
	rootComponent?: Component
	/** Mount selector. Default '#app'. */
	mountTarget?: string
	/** When true, always use {@link defaultLanguage} and ignore localStorage / environment. */
	fixedLanguage?: boolean
	/** Default or fixed language tag from masterdata (e.g. `nl-BE`). */
	defaultLanguage?: string
	/**
	 * Hook run after stores + i18n + router are wired and the environment is loaded,
	 * but before mount — for app-specific bootstrap (session restore, feature load, …).
	 */
	onReady?: (context: NabuBootstrapContext) => void | Promise<void>
}

/**
 * Standardised bootstrap shared by every Nabu app: wires pinia/i18n/router/directives,
 * configures the platform OpenAPI client (same-origin + bearer token + 401 refresh),
 * loads environment + backend translations, then mounts the config-driven root.
 */
export async function createNabuApp(options: CreateNabuAppOptions): Promise<NabuBootstrapContext> {
	const {
		router,
		messages,
		nav = [],
		brand = {},
		sidebarFooter = null,
		guestPlatformName = null,
		contentClass = undefined,
		baseUrl = '',
		rootComponent,
		mountTarget = '#app',
		onReady,
		getPermissionContext,
		preloadMasterdata = true,
		fixedLanguage,
		defaultLanguage,
	} = options

	const localeBootstrap: LocaleBootstrapOptions = { fixedLanguage, defaultLanguage }

	if (messages) {
		mergeMessages(messages)
	}

	const root = rootComponent
		?? {
			name: 'NabuApp',
			setup() {
				return () => h(NabuRoot, { nav, brand, sidebarFooter, guestPlatformName, contentClass })
			},
		}

	const app = createApp(root)
	const pinia = createPinia()

	app.use(pinia)
	app.use(i18n)
	app.use(router)
	app.directive('can', canDirective)
	app.directive('feature', featureDirective)

	if (getPermissionContext) {
		app.provide(permissionContextKey, getPermissionContext)
	}

	const environmentStore = useEnvironmentStore(pinia)
	await environmentStore.load().catch(() => {
		// deployment.json is optional; apps may run without it
	})

	OpenAPI.BASE = baseUrl
	OpenAPI.WITH_CREDENTIALS = true
	OpenAPI.TOKEN = async () => useAuthStore(pinia).accessToken ?? ''

	if (preloadMasterdata) {
		await useMasterdataStore(pinia).loadPreloaded().catch(() => {
			// retried after login in router guards when needed
		})
	}

	await applyInitialLocale(pinia, localeBootstrap)
	await useTranslationStore(pinia).load()

	const context: NabuBootstrapContext = { app, pinia, router }

	if (onReady) {
		await onReady(context)
	}

	app.mount(mountTarget)

	return context
}
