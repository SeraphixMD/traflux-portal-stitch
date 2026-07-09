import { ref } from 'vue'
import { defineStore } from 'pinia'
import { SecurityService } from '@/client'
import type { nabu_cms_core_v2_security_web_loginOutput } from '@/client'

export const useAuthStore = defineStore('auth', () => {
	const isAuthenticated = ref(false)
	// Nabu returns the access token in the login/remember response body. It must be
	// sent as `Authorization: Bearer <token>` on every subsequent request; the device
	// (`Device-site`) and `Remember` cookies are carried automatically via credentials.
	const accessToken = ref<string | null>(null)

	function reset() {
		isAuthenticated.value = false
		accessToken.value = null
	}

	async function login(payload: {
		authenticationId: string
		secret: string
		remember: boolean
		type?: string
	}): Promise<nabu_cms_core_v2_security_web_loginOutput> {
		try {
			await SecurityService.nabuCmsCoreV2SecurityWebRegisterDevice()
		}
		catch {
			// best-effort device registration
		}

		const output = await SecurityService.nabuCmsCoreV2SecurityWebLogin(payload.remember, {
			authenticationId: payload.authenticationId,
			secret: payload.secret,
			type: payload.type ?? 'password',
		})

		accessToken.value = output.token ?? null
		isAuthenticated.value = true
		return output
	}

	async function logout() {
		try {
			await SecurityService.nabuCmsCoreV2SecurityWebLogout()
		}
		catch {
			// always clear local session state
		}

		accessToken.value = null
		isAuthenticated.value = false
	}

	async function refreshAccessToken(): Promise<string | null> {
		try {
			const output = await SecurityService.nabuCmsCoreV2SecurityWebRemember()
			accessToken.value = output.token ?? null
			isAuthenticated.value = accessToken.value !== null
			return accessToken.value
		}
		catch {
			accessToken.value = null
			isAuthenticated.value = false
			return null
		}
	}

	async function restore(): Promise<boolean> {
		const token = await refreshAccessToken()
		return token !== null
	}

	return {
		isAuthenticated,
		accessToken,
		login,
		logout,
		refreshAccessToken,
		restore,
		reset,
	}
})
