<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

import { type PermissionCheck, usePermissionStore } from '@/stores/permissions'

const props = defineProps<{
	permission?: string | null
	context?: string | null
	serviceContext?: string | null
	check?: PermissionCheck | PermissionCheck[]
	fallback?: boolean
}>()

const permissionStore = usePermissionStore()
const allowed = ref(Boolean(props.fallback))
let checkId = 0

const permissionCheck = computed(() => {
	if (props.check) {
		return props.check
	}

	return {
		name: props.permission || null,
		context: props.context || null,
		serviceContext: props.serviceContext || null,
	}
})

watch(permissionCheck, async (value) => {
	const currentCheckId = ++checkId
	allowed.value = Boolean(props.fallback)

	try {
		const result = await permissionStore.can(value)
		if (currentCheckId === checkId) {
			allowed.value = result
		}
	}
	catch {
		if (currentCheckId === checkId) {
			allowed.value = false
		}
	}
}, { immediate: true, deep: true })

onBeforeUnmount(() => {
	checkId++
})
</script>

<template>
	<slot v-if="allowed" />
	<slot v-else name="fallback" />
</template>
