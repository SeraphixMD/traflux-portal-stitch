<script setup lang="ts">
import { computed } from 'vue'

import { type FeatureRule, useFeatureStore } from '@/stores/features'

const props = defineProps<{
	name?: string | null
	rule?: FeatureRule
}>()

const featureStore = useFeatureStore()

const allowed = computed(() => featureStore.feature(props.rule || props.name))
</script>

<template>
	<slot v-if="allowed" />
	<slot v-else name="fallback" />
</template>
