<script setup lang="ts">
import { useFeatureStore, usePermissionStore } from '@cubitec/nabu-core'
import { Badge, Card, CardContent, CardHeader, CardTitle, PageHeader } from '@cubitec/nabu-ui'

const featureStore = useFeatureStore()
const permissionStore = usePermissionStore()
</script>

<template>
	<div class="space-y-6">
		<PageHeader title="Dashboard" subtitle="Core SDK running against MSW-stubbed platform endpoints." />

		<div class="grid gap-4 sm:grid-cols-2">
			<Card>
				<CardHeader>
					<CardTitle>Active features</CardTitle>
				</CardHeader>
				<CardContent class="flex flex-wrap gap-2">
					<Badge v-for="feature in featureStore.activeFeatures" :key="feature">{{ feature }}</Badge>
					<span v-if="featureStore.activeFeatures.length === 0" class="text-sm text-muted-foreground">none</span>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Permissions</CardTitle>
				</CardHeader>
				<CardContent>
					<p class="text-sm text-muted-foreground">
						Granted (cached): {{ permissionStore.allowedPermissions.length }}
					</p>
					<p v-can="{ name: 'demo.secret' }" class="mt-2 text-sm">
						This line is gated by <code>v-can</code> and is visible because the mock grants everything.
					</p>
				</CardContent>
			</Card>
		</div>
	</div>
</template>
