<script setup lang="ts" generic="TAttachment = nabu_frameworks_attachments_rest_attachment_attachment">
import { Loader2 } from '@lucide/vue'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

import type { nabu_frameworks_attachments_rest_attachment_attachment } from '@/client'
import { Button } from '@cubitec/nabu-ui'
import { useAttachmentUpload } from '@/composables/useAttachmentUpload'
import { cn } from '@cubitec/nabu-ui'

const props = defineProps<{
	// nabu adaptation: backends that don't mount nabu.frameworks.attachments expose
	// their own upload endpoint (e.g. the CMS account avatar PUT) — `upload` swaps
	// the transport while keeping this picker UI. Without it, `ownerId` and
	// `attachmentType` are required and the default attachment service is used.
	upload?: (file: File) => Promise<TAttachment>
	ownerId?: string
	attachmentType?: string
	accept?: string
	reference?: string
	label?: string
}>()

const emit = defineEmits<{
	uploaded: [attachment: TAttachment]
	error: [error: unknown]
}>()

const { t } = useI18n()
const { upload: defaultUpload } = useAttachmentUpload()

const isUploading = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)

function openPicker() {
	fileInput.value?.click()
}

function onFileChange(event: Event) {
	const target = event.target as HTMLInputElement
	const file = target.files?.[0] ?? null
	selectedFile.value = file
}

async function onUpload() {
	if (!selectedFile.value) {
		return
	}

	isUploading.value = true
	try {
		const attachment = props.upload
			? await props.upload(selectedFile.value)
			// the default transport resolves to the attachment model; TAttachment only
			// deviates from the default when a custom `upload` narrows it
			: await defaultUpload({
				ownerId: props.ownerId!,
				attachmentType: props.attachmentType!,
				file: selectedFile.value,
				reference: props.reference,
			}) as TAttachment
		emit('uploaded', attachment)
		selectedFile.value = null
		if (fileInput.value) {
			fileInput.value.value = ''
		}
	}
	catch (err) {
		emit('error', err)
	}
	finally {
		isUploading.value = false
	}
}
</script>

<template>
	<div class="flex flex-wrap items-center gap-3">
		<input
			ref="fileInput"
			type="file"
			class="hidden"
			:accept="accept"
			@change="onFileChange"
		>
		<Button
			type="button"
			variant="outline"
			:disabled="isUploading"
			@click="openPicker"
		>
			{{ label ?? t('common.chooseFile') }}
		</Button>
		<span
			v-if="selectedFile"
			class="text-sm text-muted-foreground"
		>
			{{ selectedFile.name }}
		</span>
		<Button
			type="button"
			:disabled="!selectedFile || isUploading"
			@click="onUpload"
		>
			<Loader2
				v-if="isUploading"
				:class="cn('size-4 animate-spin')"
			/>
			{{ isUploading ? t('common.uploading') : t('common.upload') }}
		</Button>
	</div>
</template>
