import { computed, ref, type ComputedRef, type Ref } from 'vue'

function cloneJson<T>(value: T): T {
	return JSON.parse(JSON.stringify(value)) as T
}

export function useEditableForm<T extends object>(opts: {
	load: () => Promise<T>
	save: (draft: T) => Promise<void>
}): {
	data: Ref<T | null>
	draft: Ref<T | null>
	isEditing: Ref<boolean>
	isLoading: Ref<boolean>
	isSaving: Ref<boolean>
	error: Ref<unknown>
	isDirty: ComputedRef<boolean>
	reload(): Promise<void>
	startEdit(): void
	cancel(): void
	submit(): Promise<void>
} {
	const data = ref<T | null>(null) as Ref<T | null>
	const draft = ref<T | null>(null) as Ref<T | null>
	const isEditing = ref(false)
	const isLoading = ref(false)
	const isSaving = ref(false)
	const error = ref<unknown>(null)
	let latestCallId = 0

	const isDirty = computed(() => {
		if (data.value === null || draft.value === null) {
			return false
		}

		return JSON.stringify(data.value) !== JSON.stringify(draft.value)
	})

	async function reload() {
		// Stale-call guard (mirrors useAsync): when reloads overlap — e.g. the
		// consumer reloads for a new context while a previous load is in flight —
		// only the latest call may touch the state.
		const callId = ++latestCallId
		isLoading.value = true
		error.value = null

		try {
			const loaded = await opts.load()
			if (callId !== latestCallId) {
				return
			}

			data.value = loaded
			if (!isEditing.value) {
				draft.value = null
			}
			isLoading.value = false
		}
		catch (err) {
			if (callId !== latestCallId) {
				return
			}

			error.value = err
			isLoading.value = false
		}
	}

	function startEdit() {
		if (data.value === null) {
			return
		}

		draft.value = cloneJson(data.value)
		isEditing.value = true
		error.value = null
	}

	function cancel() {
		// Also invalidates any in-flight reload so it cannot resurrect old state.
		latestCallId++
		draft.value = null
		isEditing.value = false
		error.value = null
		isLoading.value = false
	}

	async function submit() {
		if (draft.value === null) {
			return
		}

		isSaving.value = true
		error.value = null

		try {
			await opts.save(draft.value)
			data.value = cloneJson(draft.value)
			draft.value = null
			isEditing.value = false
		}
		catch (err) {
			error.value = err
		}
		finally {
			isSaving.value = false
		}
	}

	return {
		data,
		draft,
		isEditing,
		isLoading,
		isSaving,
		error,
		isDirty,
		reload,
		startEdit,
		cancel,
		submit,
	}
}
