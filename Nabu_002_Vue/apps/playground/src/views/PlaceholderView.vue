<script setup lang="ts">
import { useRoute } from 'vue-router'
import { PageHeader } from '@cubitec/nabu-ui'

const route = useRoute()
</script>

<template>
	<PageHeader :title="String(route.name ?? route.path)" subtitle="Placeholder route — feature/permission gated in the sidebar." />
</template>
