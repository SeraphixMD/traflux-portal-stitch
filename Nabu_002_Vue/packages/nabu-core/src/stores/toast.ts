import { defineStore } from 'pinia'
import { ref } from 'vue'

import i18n from '@/plugins/i18n'

export type ToastVariant = 'success' | 'error' | 'info'

export type Toast = {
	id: number
	title?: string
	message: string
	variant: ToastVariant
}

function resolveErrorMessage(error: unknown, fallbackMessageKey?: string): string {
	if (error instanceof Error && error.message.trim() !== '') {
		return error.message
	}

	if (typeof error === 'object' && error !== null && 'message' in error) {
		const message = (error as { message?: unknown }).message
		if (typeof message === 'string' && message.trim() !== '') {
			return message
		}
	}

	return i18n.global.t(fallbackMessageKey ?? 'common.error')
}

let nextToastId = 1

export const useToastStore = defineStore('toast', () => {
	const toasts = ref<Toast[]>([])

	function dismiss(id: number) {
		toasts.value = toasts.value.filter((toast) => toast.id !== id)
	}

	function push(toast: Omit<Toast, 'id'>) {
		const id = nextToastId++
		toasts.value = [...toasts.value, { ...toast, id }]

		setTimeout(() => {
			dismiss(id)
		}, 5000)

		return id
	}

	function reportError(error: unknown, fallbackMessageKey?: string) {
		push({
			message: resolveErrorMessage(error, fallbackMessageKey),
			variant: 'error',
		})
	}

	return {
		toasts,
		push,
		dismiss,
		reportError,
	}
})
