import type { Component } from 'vue'

import type { PermissionCheck } from '@/stores/permissions'

export type NavItem = {
	/** i18n key (resolved via `t()`) or a literal label. */
	label: string
	/** Router target. */
	to: string
	/** Icon component (lucide) — shown next to the label and as the icon-collapsed representation. */
	icon?: Component
	/** Optional feature rule gating visibility (uses the `v-feature` directive). */
	feature?: string
	/** Optional permission gating visibility (uses the `v-can` directive). */
	can?: PermissionCheck | PermissionCheck[] | string
	/**
	 * Optional dynamic visibility hook — return false to hide the item. Evaluated
	 * reactively: reading reactive state (e.g. a Pinia store) inside the hook
	 * re-filters the nav when that state changes.
	 */
	visible?: () => boolean
}

/** A group of nav items; sections are rendered with separators between them. */
export type NavSection = {
	id?: string
	items: NavItem[]
}

export type BrandConfig = {
	/** i18n key or literal shown as the brand title. */
	title?: string
	/** Router target for the brand lockup (default '/'). */
	to?: string
	/** App logo (public path or URL). When set, replaces the default icon + title lockup. */
	logoSrc?: string
	logoAlt?: string
}
