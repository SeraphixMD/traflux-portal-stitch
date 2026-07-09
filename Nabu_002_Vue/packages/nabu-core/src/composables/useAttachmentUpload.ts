import { ref, type Ref } from 'vue'

import { AttachmentService, type nabu_frameworks_attachments_rest_attachment_attachment } from '@/client'

export function useAttachmentUpload(): {
	upload: (opts: {
		ownerId: string
		attachmentType: string
		file: File
		priority?: number
		reference?: string
	}) => Promise<nabu_frameworks_attachments_rest_attachment_attachment>
	isUploading: Ref<boolean>
	error: Ref<unknown>
} {
	const isUploading = ref(false)
	const error = ref<unknown>(null)

	async function upload(opts: {
		ownerId: string
		attachmentType: string
		file: File
		priority?: number
		reference?: string
	}): Promise<nabu_frameworks_attachments_rest_attachment_attachment> {
		isUploading.value = true
		error.value = null

		try {
			const result = await AttachmentService.nabuFrameworksAttachmentsRestAttachmentCreate(
				opts.ownerId,
				opts.attachmentType,
				opts.priority,
				undefined,
				opts.reference,
				opts.file,
			)
			return result
		}
		catch (err) {
			error.value = err
			throw err
		}
		finally {
			isUploading.value = false
		}
	}

	return {
		upload,
		isUploading,
		error,
	}
}
