import type { Directive } from 'vue'

import { type PermissionCheck, usePermissionStore } from '@/stores/permissions'

type CanDirectiveValue = PermissionCheck | PermissionCheck[] | string | null | undefined

type CanElement = HTMLElement & {
	canDisplay?: string
	canCheckId?: number
}

async function updateCan(element: CanElement, value: CanDirectiveValue) {
	const permissionStore = usePermissionStore()
	const checkId = (element.canCheckId ?? 0) + 1
	element.canCheckId = checkId
	element.style.display = 'none'

	if (!value) {
		element.style.display = element.canDisplay ?? ''
		return
	}

	try {
		const allowed = await permissionStore.can(value)
		if (element.canCheckId === checkId) {
			element.style.display = allowed ? element.canDisplay ?? '' : 'none'
		}
	}
	catch {
		if (element.canCheckId === checkId) {
			element.style.display = 'none'
		}
	}
}

export const canDirective: Directive<CanElement, CanDirectiveValue> = {
	mounted(element, binding) {
		element.canDisplay = element.style.display
		void updateCan(element, binding.value)
	},
	updated(element, binding) {
		if (binding.value !== binding.oldValue) {
			void updateCan(element, binding.value)
		}
	},
	beforeUnmount(element) {
		element.canCheckId = (element.canCheckId ?? 0) + 1
	},
}
