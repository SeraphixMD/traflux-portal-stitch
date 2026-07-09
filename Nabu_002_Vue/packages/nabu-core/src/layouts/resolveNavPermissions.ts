import { permissionContextKey } from '@/keys'
import type { PermissionCheck } from '@/stores/permissions'
import type { NavItem, NavSection } from '@/layouts/types'
import { computed, inject, type ComputedRef } from 'vue'

export type ResolvedNavItem = NavItem & {
	permissionCheck?: PermissionCheck | PermissionCheck[] | string
}

export type ResolvedNavSection = Omit<NavSection, 'items'> & {
	items: ResolvedNavItem[]
}

function withPermissionContext(
	can: NonNullable<NavItem['can']>,
	context: string | null | undefined,
): PermissionCheck | PermissionCheck[] | string {
	if (typeof can === 'string') {
		return { name: can, context: context ?? null }
	}

	if (Array.isArray(can)) {
		return can.map((entry) => ({
			...entry,
			context: entry.context ?? context ?? null,
		}))
	}

	return {
		...can,
		context: can.context ?? context ?? null,
	}
}

export function useResolvedNav(nav: () => NavSection[]): ComputedRef<ResolvedNavSection[]> {
	const getPermissionContext = inject(permissionContextKey, () => null)

	return computed(() => {
		const context = getPermissionContext()

		return nav().map((section) => ({
			...section,
			items: section.items.map((item) => ({
				...item,
				permissionCheck: item.can ? withPermissionContext(item.can, context) : undefined,
			})),
		}))
	})
}
