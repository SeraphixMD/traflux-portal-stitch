import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { SecurityService, type nabu_cms_core_v2_security_shared_canInput } from '@/client'

export type PermissionCheck = {
	name?: string | null
	context?: string | null
	serviceContext?: string | null
}

type CanRequest = PermissionCheck | PermissionCheck[] | string

const batchDelay = 50

const allowedPermissions = ref<PermissionCheck[]>([])
const disallowedPermissions = ref<PermissionCheck[]>([])
const permissionsToCheck = ref<PermissionCheck[]>([])
const permissionsBeingChecked = ref<PermissionCheck[]>([])

let canTimer: ReturnType<typeof setTimeout> | null = null
let permissionCheckPromise: Promise<void> | null = null
let resolvePermissionCheck: (() => void) | null = null
let rejectPermissionCheck: ((reason?: unknown) => void) | null = null
let permissionBeingCheckedPromise: Promise<void> | null = null
let batchWaiting = false

function normalizeServiceContext(value: string | null | undefined) {
	return value || 'default'
}

function isSamePermission(a: PermissionCheck, b: PermissionCheck) {
	return normalizeServiceContext(a.serviceContext) === normalizeServiceContext(b.serviceContext)
		&& (a.name || null) === (b.name || null)
		&& (a.context || null) === (b.context || null)
}

function getPermissionKey(permission: PermissionCheck) {
	return `${permission.name || 'no-name'}::${permission.context || 'no-context'}::${normalizeServiceContext(permission.serviceContext)}`
}

function normalizeRequest(request: CanRequest, context?: string | null, serviceContext?: string | null) {
	const permissions = typeof request === 'string'
		? [{ name: request, context, serviceContext }]
		: Array.isArray(request)
			? request
			: [request]

	return Object.values(permissions.reduce((result, permission) => {
		result[getPermissionKey(permission)] = {
			name: permission.name || null,
			context: permission.context || null,
			serviceContext: permission.serviceContext || null,
		}
		return result
	}, {} as Record<string, PermissionCheck>))
}

function mergePermissions(target: PermissionCheck[], permissions: PermissionCheck[]) {
	permissions.forEach((permission) => {
		if (!target.some((existing) => isSamePermission(existing, permission))) {
			target.push(permission)
		}
	})
}

function createPermissionCheckPromise() {
	if (!permissionCheckPromise) {
		permissionCheckPromise = new Promise((resolve, reject) => {
			resolvePermissionCheck = resolve
			rejectPermissionCheck = reject
		})
	}

	return permissionCheckPromise
}

async function postCan(permissions: PermissionCheck[]) {
	return await SecurityService.nabuCmsCoreV2SecuritySharedCan({
		permissions: permissions as NonNullable<nabu_cms_core_v2_security_shared_canInput['permissions']>,
	})
}

async function loadCan(permissions: PermissionCheck[]) {
	mergePermissions(permissionsToCheck.value, permissions)
	if (canTimer) {
		clearTimeout(canTimer)
		canTimer = null
	}

	if (!permissionsToCheck.value.length) {
		return
	}

	const promise = createPermissionCheckPromise()
	const waitAndGo = () => {
		canTimer = setTimeout(() => {
			batchWaiting = false
			permissionBeingCheckedPromise = permissionCheckPromise
			permissionCheckPromise = null
			const resolveCurrent = resolvePermissionCheck
			const rejectCurrent = rejectPermissionCheck
			resolvePermissionCheck = null
			rejectPermissionCheck = null
			mergePermissions(permissionsBeingChecked.value, permissionsToCheck.value.splice(0))

			if (!permissionsBeingChecked.value.length) {
				permissionBeingCheckedPromise = null
				resolveCurrent?.()
				return
			}

			postCan(permissionsBeingChecked.value)
				.then((result) => {
					permissionsBeingChecked.value.splice(0)
					mergePermissions(allowedPermissions.value, result.allowed ?? [])
					mergePermissions(disallowedPermissions.value, result.disallowed ?? [])
					permissionBeingCheckedPromise = null
					resolveCurrent?.()
				})
				.catch((error) => {
					permissionsBeingChecked.value.splice(0)
					permissionBeingCheckedPromise = null
					rejectCurrent?.(error)
				})
		}, batchDelay)
	}

	if (permissionBeingCheckedPromise) {
		if (!batchWaiting) {
			permissionBeingCheckedPromise.then(waitAndGo, waitAndGo)
			batchWaiting = true
		}
	}
	else {
		waitAndGo()
	}

	return await promise
}

export const usePermissionStore = defineStore('permissions', () => {
	const isChecking = computed(() => Boolean(permissionCheckPromise || permissionBeingCheckedPromise || canTimer))

	async function can(request: CanRequest, context?: string | null, serviceContext?: string | null, cachedOnly = false) {
		const permissions = normalizeRequest(request, context, serviceContext)
		const disallowed = permissions.filter((permission) => {
			return disallowedPermissions.value.some((cached) => isSamePermission(cached, permission))
		})

		if (disallowed.length) {
			return false
		}

		let remaining = permissions.filter((permission) => {
			return !allowedPermissions.value.some((cached) => isSamePermission(cached, permission))
		})

		if (!remaining.length) {
			return true
		}

		if (cachedOnly) {
			return false
		}

		const queuedKeys = new Set([
			...permissionsToCheck.value,
			...permissionsBeingChecked.value,
		].map(getPermissionKey))

		remaining = remaining.filter((permission) => !queuedKeys.has(getPermissionKey(permission)))
		if (remaining.length) {
			await loadCan(remaining)
		}
		else if (permissionCheckPromise) {
			await permissionCheckPromise
		}
		else if (permissionBeingCheckedPromise) {
			await permissionBeingCheckedPromise
		}

		return await can(permissions, null, null, true)
	}

	async function cant(request: CanRequest, context?: string | null, serviceContext?: string | null) {
		return !await can(request, context, serviceContext)
	}

	function forgetPermissions() {
		allowedPermissions.value.splice(0)
		disallowedPermissions.value.splice(0)
		permissionsToCheck.value.splice(0)
		permissionsBeingChecked.value.splice(0)
	}

	return {
		allowedPermissions,
		disallowedPermissions,
		isChecking,
		can,
		cant,
		forgetPermissions,
	}
})
