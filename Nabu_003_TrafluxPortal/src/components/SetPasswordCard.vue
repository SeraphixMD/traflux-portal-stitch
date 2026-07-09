<script setup lang="ts">
// Shared form for the reset-password and invite set-password guest flows: both
// post {authenticationId, secret, password} and only differ in title + endpoint.
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useToastStore } from '@cubitec/nabu-core'
import { ApiError } from '@cubitec/nabu-core/client'
import { Button, Card, CardContent, CardHeader, CardTitle, FormField, PasswordField, TextLink } from '@cubitec/nabu-ui'

const props = defineProps<{
	title: string
	/** False when the mail link is missing its id/secret query parameters. */
	valid: boolean
	submit: (password: string) => Promise<void>
}>()

const { t } = useI18n()
const router = useRouter()
const toastStore = useToastStore()

const password = ref('')
const repeat = ref('')
const passwordError = ref('')
const repeatError = ref('')
const submitting = ref(false)

async function onSubmit() {
	// legacy portal rule: minimum eight characters (regex .{8,}$) + repeat check
	passwordError.value = password.value.length < 8 ? t('setPassword.tooShort') : ''
	repeatError.value = repeat.value !== password.value ? t('setPassword.mismatch') : ''
	if (passwordError.value || repeatError.value) {
		return
	}

	submitting.value = true
	try {
		await props.submit(password.value)
		toastStore.push({ message: t('setPassword.success'), variant: 'success' })
		await router.push('/login')
	}
	catch (error) {
		// the backend answers 401 when the id/secret pair is expired or already used
		if (error instanceof ApiError && error.status === 401) {
			toastStore.push({ message: t('setPassword.linkExpired'), variant: 'error' })
		}
		else {
			toastStore.reportError(error)
		}
	}
	finally {
		submitting.value = false
	}
}
</script>

<template>
	<Card>
		<form v-if="valid" @submit.prevent="onSubmit">
			<CardHeader>
				<CardTitle>{{ title }}</CardTitle>
			</CardHeader>
			<CardContent class="space-y-4">
				<FormField :label="t('setPassword.password')" :error="passwordError" v-slot="{ id }">
					<PasswordField :id="id" v-model="password" autocomplete="new-password" />
				</FormField>
				<FormField :label="t('setPassword.repeat')" :error="repeatError" v-slot="{ id }">
					<PasswordField :id="id" v-model="repeat" autocomplete="new-password" />
				</FormField>
				<Button type="submit" class="w-full" :loading="submitting" data-testid="set-password-submit">
					{{ t('setPassword.submit') }}
				</Button>
			</CardContent>
		</form>
		<template v-else>
			<CardHeader>
				<CardTitle>{{ title }}</CardTitle>
			</CardHeader>
			<CardContent class="space-y-4">
				<p class="text-sm text-muted-foreground" data-testid="invalid-link">{{ t('setPassword.invalidLink') }}</p>
				<TextLink as-child>
					<RouterLink to="/login">{{ t('setPassword.backToLogin') }}</RouterLink>
				</TextLink>
			</CardContent>
		</template>
	</Card>
</template>
