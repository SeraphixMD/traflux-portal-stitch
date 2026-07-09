import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { usePermissionStore } from '@cubitec/nabu-core'

import { ComponentService } from '@/api/generated'
import type { portal_site_rest_security_account_meOutput } from '@/api/generated'

const STORAGE_KEY = 'traflux.activeContextId'

// Replaces the @cubitec/recub me/contexts layer that the nabu-vue README promises
// but that does not exist (EVALUATION.md E1).
export const useSessionStore = defineStore('session', () => {
	const me = ref<portal_site_rest_security_account_meOutput | null>(null)
	const activeContextId = ref<string | null>(null)

	const contexts = computed(() => me.value?.contexts ?? [])
	const activeContext = computed(() => contexts.value.find((context) => context.id === activeContextId.value) ?? null)

	async function load() {
		me.value = await ComponentService.portalSiteRestSecurityAccountMe()
		const stored = localStorage.getItem(STORAGE_KEY)
		const valid = stored !== null && contexts.value.some((context) => context.id === stored)
		activeContextId.value = valid ? stored : (contexts.value[0]?.id ?? null)
	}

	function setContext(id: string) {
		if (contexts.value.some((context) => context.id === id)) {
			activeContextId.value = id
			localStorage.setItem(STORAGE_KEY, id)
			usePermissionStore().forgetPermissions()
		}
	}

	function clear() {
		me.value = null
		activeContextId.value = null
	}

	return { me, contexts, activeContextId, activeContext, load, setContext, clear }
})
