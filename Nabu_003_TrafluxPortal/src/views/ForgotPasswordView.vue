<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToastStore } from '@cubitec/nabu-core'
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, FormField, Input, TextLink } from '@cubitec/nabu-ui'

import { ComponentService } from '@/api/generated'

const { t } = useI18n()
const toastStore = useToastStore()

const email = ref('')
const sent = ref(false)
const submitting = ref(false)

async function onSubmit() {
	submitting.value = true
	try {
		await ComponentService.portalSiteRestSecurityAccountSendForgotPasswordMail(email.value)
		sent.value = true
	}
	catch (error) {
		toastStore.reportError(error)
	}
	finally {
		submitting.value = false
	}
}
</script>

<template>
	<Card>
		<form @submit.prevent="onSubmit">
			<CardHeader>
				<CardTitle>{{ t('forgotPassword.title') }}</CardTitle>
				<CardDescription>{{ t('forgotPassword.hint') }}</CardDescription>
			</CardHeader>
			<CardContent class="space-y-4">
				<template v-if="!sent">
					<FormField :label="t('login.email')" v-slot="{ id }">
						<Input :id="id" v-model="email" type="email" autocomplete="username" required />
					</FormField>
					<Button type="submit" class="w-full" :loading="submitting" data-testid="forgot-submit">
						{{ t('forgotPassword.submit') }}
					</Button>
				</template>
				<p v-else class="text-sm text-muted-foreground" data-testid="forgot-sent">{{ t('forgotPassword.sent') }}</p>
				<TextLink as-child>
					<RouterLink to="/login">{{ t('setPassword.backToLogin') }}</RouterLink>
				</TextLink>
			</CardContent>
		</form>
	</Card>
</template>
