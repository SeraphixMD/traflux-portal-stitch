<script setup lang="ts">
defineProps<{
	message: string
}>()
</script>

<template>
	<p class="rounded-md border border-dashed border-border px-3 py-2 text-sm text-muted-foreground">
		{{ message }}
	</p>
</template>
