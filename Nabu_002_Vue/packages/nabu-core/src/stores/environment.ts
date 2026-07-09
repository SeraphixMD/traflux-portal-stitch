import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export type EnvironmentParameters = Record<string, unknown>

export const useEnvironmentStore = defineStore('environment', () => {
	const parameters = ref<EnvironmentParameters | null>(null)
	const isLoaded = computed(() => parameters.value !== null)

	function setParameters(value: EnvironmentParameters) {
		parameters.value = value
	}

	async function load() {
		const response = await fetch('/deployment.json', {
			cache: 'no-store',
			headers: {
				Accept: 'application/json',
			},
		})

		if (!response.ok) {
			throw new Error(`Failed to load deployment.json with status ${response.status}`)
		}

		const value = await response.json() as unknown
		if (value === null || Array.isArray(value) || typeof value !== 'object') {
			throw new Error('deployment.json must contain a JSON object')
		}

		setParameters(value as EnvironmentParameters)
		return parameters.value
	}

	function getParameter<T = unknown>(key: string) {
		return parameters.value?.[key] as T | undefined
	}

	return {
		parameters,
		isLoaded,
		setParameters,
		load,
		getParameter,
	}
})
