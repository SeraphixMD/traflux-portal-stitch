import type { Directive } from 'vue'
import { watch } from 'vue'

import { type FeatureRule, useFeatureStore } from '@/stores/features'

type FeatureElement = HTMLElement & {
	featureDisplay?: string
	featureStopWatch?: () => void
}

function updateFeature(element: FeatureElement, value: FeatureRule) {
	if (!value) {
		element.style.display = element.featureDisplay ?? ''
		return
	}

	const featureStore = useFeatureStore()
	element.style.display = featureStore.feature(value) ? element.featureDisplay ?? '' : 'none'
}

export const featureDirective: Directive<FeatureElement, FeatureRule> = {
	mounted(element, binding) {
		element.featureDisplay = element.style.display
		const featureStore = useFeatureStore()

		element.featureStopWatch = watch(
			() => [binding.value, featureStore.activeFeatures, featureStore.isLoaded] as const,
			() => updateFeature(element, binding.value),
			{ immediate: true },
		)
	},
	updated(element, binding) {
		if (binding.value !== binding.oldValue) {
			updateFeature(element, binding.value)
		}
	},
	beforeUnmount(element) {
		element.featureStopWatch?.()
	},
}
