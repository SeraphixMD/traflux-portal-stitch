<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useAuthStore, useToastStore } from '@cubitec/nabu-core'
import { Button, Card, CardContent, CardHeader, CardTitle, FormField, Input, PasswordField } from '@cubitec/nabu-ui'

const { t } = useI18n()
const router = useRouter()
const authStore = useAuthStore()
const toastStore = useToastStore()

const authenticationId = ref('demo@cubitec.be')
const secret = ref('demo')
const submitting = ref(false)

async function onSubmit() {
	submitting.value = true
	try {
		await authStore.login({ authenticationId: authenticationId.value, secret: secret.value, remember: true })
		await router.push('/dashboard')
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
				<CardTitle>{{ t('login.title') }}</CardTitle>
			</CardHeader>
			<CardContent class="space-y-4">
				<FormField :label="'Email'" v-slot="{ id }">
					<Input :id="id" v-model="authenticationId" type="email" autocomplete="username" />
				</FormField>
				<FormField :label="'Password'" v-slot="{ id }">
					<PasswordField :id="id" v-model="secret" autocomplete="current-password" />
				</FormField>
				<Button type="submit" class="w-full" :loading="submitting">{{ t('login.submit') }}</Button>
			</CardContent>
		</form>
	</Card>
</template>
