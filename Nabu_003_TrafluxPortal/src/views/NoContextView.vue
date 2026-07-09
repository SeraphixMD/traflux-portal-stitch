<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@cubitec/nabu-core'
import { Button } from '@cubitec/nabu-ui'

const { t } = useI18n()
const authStore = useAuthStore()
</script>

<template>
	<div class="space-y-4">
		<h2 class="text-lg font-semibold">{{ t('noContext.title') }}</h2>
		<p class="text-muted-foreground">{{ t('noContext.hint') }}</p>
		<Button variant="outline" @click="authStore.logout()">{{ t('nav.logout') }}</Button>
	</div>
</template>
