<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
	AsyncSection,
	FileUpload,
	LANGUAGE_MASTERDATA_CATEGORY,
	languageEntryLabel,
	useEditableForm,
	useMasterdataStore,
	useToastStore,
	type AsyncStatus,
} from '@cubitec/nabu-core'
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
	Button,
	DatePicker,
	DetailField,
	DetailSection,
	FormField,
	Input,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
	formatDate,
} from '@cubitec/nabu-ui'

import { fetchAccount, updateAccount, uploadAvatar, type Account } from '@/api/account'
import { useSessionStore } from '@/stores/session'

const { t } = useI18n()
const toastStore = useToastStore()
const session = useSessionStore()
const masterdata = useMasterdataStore()

const form = useEditableForm<Account>({ load: fetchAccount, save: updateAccount })
void form.reload()

const status = computed<AsyncStatus>(() => {
	if (form.data.value) {
		return 'success'
	}
	return form.error.value ? 'error' : 'loading'
})

// rendered only while editing; the draft exists from startEdit() until submit/cancel
const draft = computed(() => form.draft.value as Account)

const languages = computed(() => masterdata.list(LANGUAGE_MASTERDATA_CATEGORY))
const initials = computed(() => (session.me?.alias ?? '').slice(0, 2).toUpperCase())

// DatePicker uses a string | null model; the account birthdate is string | undefined
const birthdate = computed({
	get: () => draft.value?.birthdate ?? null,
	set: (value: string | null) => {
		draft.value.birthdate = value ?? undefined
	},
})

async function onSave() {
	await form.submit()
	if (form.error.value) {
		toastStore.reportError(form.error.value)
		return
	}
	toastStore.push({ message: t('profile.saved'), variant: 'success' })
}

function onAvatarFile(file: File) {
	return uploadAvatar(form.data.value!.id, file)
}

async function onAvatarUploaded() {
	toastStore.push({ message: t('profile.avatarSaved'), variant: 'success' })
	// refresh the page data and the sidebar avatar
	await Promise.all([form.reload(), session.load()])
}
</script>

<template>
	<div class="space-y-6">
		<Teleport defer to="#page-header-actions">
			<template v-if="form.isEditing.value">
				<Button
					type="button"
					variant="outline"
					:disabled="form.isSaving.value"
					data-testid="profile-cancel"
					@click="form.cancel()"
				>
					{{ t('profile.cancel') }}
				</Button>
				<Button type="button" :loading="form.isSaving.value" data-testid="profile-save" @click="onSave">
					{{ t('profile.save') }}
				</Button>
			</template>
			<Button
				v-else
				type="button"
				:disabled="!form.data.value"
				data-testid="profile-edit"
				@click="form.startEdit()"
			>
				{{ t('profile.edit') }}
			</Button>
		</Teleport>

		<AsyncSection :status="status" @retry="form.reload()">
			<div class="space-y-6">
				<div class="flex items-center gap-4">
					<Avatar class="size-16">
						<AvatarImage v-if="form.data.value?.avatar" :src="form.data.value.avatar" />
						<AvatarFallback>{{ initials }}</AvatarFallback>
					</Avatar>
					<FileUpload
						accept="image/*"
						:upload="onAvatarFile"
						:label="t('profile.changeAvatar')"
						@uploaded="onAvatarUploaded"
						@error="toastStore.reportError($event)"
					/>
				</div>

				<form v-if="form.isEditing.value && form.draft.value" class="max-w-lg space-y-4" @submit.prevent="onSave">
					<FormField :label="t('profile.email')" v-slot="{ id }">
						<Input :id="id" v-model="draft.email" type="email" autocomplete="email" />
					</FormField>
					<FormField :label="t('profile.givenName')" v-slot="{ id }">
						<Input :id="id" v-model="draft.givenName" data-testid="profile-given-name" autocomplete="given-name" />
					</FormField>
					<FormField :label="t('profile.familyName')" v-slot="{ id }">
						<Input :id="id" v-model="draft.familyName" autocomplete="family-name" />
					</FormField>
					<FormField :label="t('profile.birthdate')">
						<DatePicker v-model="birthdate" class="w-full" />
					</FormField>
					<FormField :label="t('profile.phoneNumber')" v-slot="{ id }">
						<Input :id="id" v-model="draft.phoneNumber" type="tel" autocomplete="tel" />
					</FormField>
					<FormField :label="t('profile.language')" v-slot="{ id }">
						<Select v-model="draft.languageId">
							<SelectTrigger :id="id" class="w-full">
								<SelectValue :placeholder="t('profile.languagePlaceholder')" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem v-for="entry in languages" :key="entry.id" :value="entry.id">
									{{ languageEntryLabel(entry) }}
								</SelectItem>
							</SelectContent>
						</Select>
					</FormField>
				</form>

				<DetailSection v-else :title="t('profile.section')">
					<DetailField :label="t('profile.email')" :value="form.data.value?.email" />
					<DetailField :label="t('profile.givenName')" :value="form.data.value?.givenName" />
					<DetailField :label="t('profile.familyName')" :value="form.data.value?.familyName" />
					<DetailField :label="t('profile.birthdate')" :value="formatDate(form.data.value?.birthdate)" />
					<DetailField :label="t('profile.phoneNumber')" :value="form.data.value?.phoneNumber" />
					<DetailField :label="t('profile.language')" :value="masterdata.label(form.data.value?.languageId)" />
				</DetailSection>
			</div>
		</AsyncSection>
	</div>
</template>
