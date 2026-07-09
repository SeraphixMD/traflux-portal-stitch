import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { PagebuilderService } from '@/client'
import { useMasterdataStore } from '@/stores/masterdata'

export type FeatureRule = string | null | undefined

type FeatureTokenType = 'feature' | 'and' | 'or' | 'not' | 'open' | 'close'

type FeatureToken = {
	type: FeatureTokenType
	value?: string
}

const activeFeatures = ref<string[]>([])
const loaded = ref(false)

function isFeatureCharacter(value: string) {
	return /[A-Za-z0-9_.:-]/.test(value)
}

function tokenize(rule: string) {
	const tokens: FeatureToken[] = []
	let index = 0

	while (index < rule.length) {
		const current = rule[index]

		if (/\s/.test(current)) {
			index++
			continue
		}

		if (rule.startsWith('&&', index)) {
			tokens.push({ type: 'and' })
			index += 2
			continue
		}

		if (rule.startsWith('||', index)) {
			tokens.push({ type: 'or' })
			index += 2
			continue
		}

		if (current === '!') {
			tokens.push({ type: 'not' })
			index++
			continue
		}

		if (current === '(') {
			tokens.push({ type: 'open' })
			index++
			continue
		}

		if (current === ')') {
			tokens.push({ type: 'close' })
			index++
			continue
		}

		if (isFeatureCharacter(current)) {
			const start = index
			while (index < rule.length && isFeatureCharacter(rule[index])) {
				index++
			}
			tokens.push({ type: 'feature', value: rule.slice(start, index) })
			continue
		}

		throw new Error(`Invalid feature rule token: ${current}`)
	}

	return tokens
}

function evaluateTokens(tokens: FeatureToken[], isActive: (feature: string) => boolean) {
	let index = 0

	function readToken() {
		return tokens[index]
	}

	function consume(type: FeatureTokenType) {
		if (readToken()?.type === type) {
			index++
			return true
		}

		return false
	}

	function parsePrimary(): boolean {
		const token = readToken()

		if (consume('not')) {
			return !parsePrimary()
		}

		if (consume('open')) {
			const value = parseOr()
			if (!consume('close')) {
				throw new Error('Invalid feature rule: missing closing parenthesis')
			}
			return value
		}

		if (token?.type === 'feature' && token.value) {
			index++
			return isActive(token.value)
		}

		throw new Error('Invalid feature rule')
	}

	function parseAnd(): boolean {
		let value = parsePrimary()
		while (consume('and')) {
			const next = parsePrimary()
			value = value && next
		}
		return value
	}

	function parseOr(): boolean {
		let value = parseAnd()
		while (consume('or')) {
			const next = parseAnd()
			value = value || next
		}
		return value
	}

	const result = parseOr()
	if (index !== tokens.length) {
		throw new Error('Invalid feature rule')
	}
	return result
}

export const useFeatureStore = defineStore('features', () => {
	const isLoaded = computed(() => loaded.value)

	function setActive(features: string[]) {
		activeFeatures.value = [...new Set(features)]
		loaded.value = true
	}

	async function load() {
		const names = new Set<string>()

		// Match legacy pagebuilder: enabledFeatures come from page configuration
		// (skeleton / app bootstrap), not only from the feature catalog endpoint.
		const [configurationResult, featureResult] = await Promise.allSettled([
			PagebuilderService.nabuWebPageCoreV2RestConfigurationGet(),
			PagebuilderService.nabuWebPageCoreV2RestFeatureGet(),
		])

		if (configurationResult.status === 'fulfilled') {
			const configuration = configurationResult.value
			for (const name of configuration.enabledFeatures ?? []) {
				if (typeof name === 'string' && name.length > 0) {
					names.add(name)
				}
			}

			// When page configuration starts carrying preloaded masterdata, ingest it here.
			for (const content of configuration.contents ?? []) {
				if (content.key === 'masterdata' && content.content) {
					try {
						const payload = typeof content.content === 'string'
							? JSON.parse(content.content)
							: content.content
						useMasterdataStore().ingestFromConfigurationPayload(payload)
					}
					catch {
						// ignore malformed configuration payloads
					}
				}
			}
		}

		if (featureResult.status === 'fulfilled') {
			for (const feature of featureResult.value.enabled ?? []) {
				if (typeof feature.name === 'string' && feature.name.length > 0) {
					names.add(feature.name)
				}
			}
		}

		setActive([...names])
		return activeFeatures.value
	}

	function hasFeature(feature: string) {
		return activeFeatures.value.includes(feature)
	}

	function feature(rule: FeatureRule) {
		if (!rule) {
			return false
		}

		return evaluateTokens(tokenize(rule), hasFeature)
	}

	return {
		activeFeatures,
		isLoaded,
		setActive,
		load,
		hasFeature,
		feature,
	}
})
