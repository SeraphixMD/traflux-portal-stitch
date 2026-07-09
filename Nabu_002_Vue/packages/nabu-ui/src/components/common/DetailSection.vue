<script setup lang="ts">
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

defineProps<{
	title: string
}>()
</script>

<template>
	<Card>
		<CardHeader>
			<CardTitle>{{ title }}</CardTitle>
		</CardHeader>
		<CardContent>
			<div class="grid gap-4 sm:grid-cols-2">
				<slot />
			</div>
		</CardContent>
	</Card>
</template>
