<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore, useToastStore } from '@cubitec/nabu-core'
import {
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	CheckboxField,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	FormField,
	Input,
	PasswordField,
	TextLink,
} from '@cubitec/nabu-ui'

import { ComponentService } from '@/api/generated'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const toastStore = useToastStore()

const authenticationId = ref('')
const secret = ref('')
const remember = ref(true)
const submitting = ref(false)

// Dev-only 1-click login; credentials come from the gitignored .env.local.
const devLoginId = import.meta.env.VITE_DEV_LOGIN_ID as string | undefined
const devLoginSecret = import.meta.env.VITE_DEV_LOGIN_SECRET as string | undefined
const showDevLogin = import.meta.env.DEV && !!devLoginId && !!devLoginSecret

async function login(id: string, password: string) {
	submitting.value = true
	try {
		await authStore.login({ authenticationId: id, secret: password, remember: remember.value })
		// return to the deep link that sent the user here; same-origin paths only
		const redirect = route.query.redirect
		const target = typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
			? redirect
			: '/'
		await router.push(target)
	}
	catch (error) {
		toastStore.reportError(error)
	}
	finally {
		submitting.value = false
	}
}

function onSubmit() {
	return login(authenticationId.value, secret.value)
}

function onDevLogin() {
	return login(devLoginId!, devLoginSecret!)
}

// Request access
const accessOpen = ref(false)
const accessSubmitted = ref(false)
const accessBusy = ref(false)
const accessForm = ref({
	lastName: '',
	firstName: '',
	clientNumber: '',
	clientName: '',
	lastInvoiceNumber: '',
	email: '',
})

function resetAccessForm() {
	accessSubmitted.value = false
	accessForm.value = { lastName: '', firstName: '', clientNumber: '', clientName: '', lastInvoiceNumber: '', email: '' }
}

async function submitAccessRequest() {
	accessBusy.value = true
	try {
		await ComponentService.portalSiteRestSecurityAccountAccessRequest(accessForm.value)
		accessSubmitted.value = true
	}
	catch (error) {
		toastStore.reportError(error)
	}
	finally {
		accessBusy.value = false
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
				<FormField :label="t('login.email')" v-slot="{ id }">
					<Input :id="id" v-model="authenticationId" type="email" autocomplete="username" />
				</FormField>
				<FormField :label="t('login.password')">
					<template #label-end>
						<TextLink as-child class="ml-auto">
							<RouterLink to="/forgot-password" data-testid="forgot-link">{{ t('login.forgot') }}</RouterLink>
						</TextLink>
					</template>
					<template #default="{ id }">
						<PasswordField :id="id" v-model="secret" autocomplete="current-password" />
					</template>
				</FormField>
				<CheckboxField v-model="remember" :label="t('login.remember')" />
				<Button type="submit" class="w-full" :loading="submitting">{{ t('login.submit') }}</Button>
				<Button
					v-if="showDevLogin"
					type="button"
					variant="outline"
					class="w-full"
					:loading="submitting"
					data-testid="dev-login"
					@click="onDevLogin"
				>
					Dev login ({{ devLoginId }})
				</Button>
				<div class="text-center">
					<TextLink as="button" type="button" @click="accessOpen = true; resetAccessForm()">
						{{ t('login.requestAccess') }}
					</TextLink>
				</div>
			</CardContent>
		</form>
	</Card>

	<!-- Request Access dialog -->
	<Dialog v-model:open="accessOpen">
		<DialogContent class="max-w-md">
			<DialogHeader>
				<DialogTitle>{{ t('requestAccess.title') }}</DialogTitle>
				<DialogDescription>{{ t('requestAccess.description') }}</DialogDescription>
			</DialogHeader>
			<template v-if="!accessSubmitted">
				<form class="space-y-3" @submit.prevent="submitAccessRequest">
					<FormField :label="t('requestAccess.lastName')" v-slot="{ id }">
						<Input :id="id" v-model="accessForm.lastName" required />
					</FormField>
					<FormField :label="t('requestAccess.firstName')" v-slot="{ id }">
						<Input :id="id" v-model="accessForm.firstName" required />
					</FormField>
					<FormField :label="t('requestAccess.clientNumber')" v-slot="{ id }">
						<Input :id="id" v-model="accessForm.clientNumber" required />
					</FormField>
					<FormField :label="t('requestAccess.clientName')" v-slot="{ id }">
						<Input :id="id" v-model="accessForm.clientName" required />
					</FormField>
					<FormField :label="t('requestAccess.lastInvoiceNumber')" v-slot="{ id }">
						<Input :id="id" v-model="accessForm.lastInvoiceNumber" required />
					</FormField>
					<FormField :label="t('requestAccess.email')" v-slot="{ id }">
						<Input :id="id" v-model="accessForm.email" type="email" required />
					</FormField>
					<DialogFooter>
						<DialogClose as-child>
							<Button variant="outline" type="button">{{ t('requestAccess.cancel') }}</Button>
						</DialogClose>
						<Button type="submit" :loading="accessBusy">{{ t('requestAccess.submit') }}</Button>
					</DialogFooter>
				</form>
			</template>
			<template v-else>
				<p class="text-sm text-muted-foreground">{{ t('requestAccess.success') }}</p>
				<DialogFooter>
					<Button variant="outline" @click="accessOpen = false">{{ t('requestAccess.close') }}</Button>
				</DialogFooter>
			</template>
		</DialogContent>
	</Dialog>
</template>
