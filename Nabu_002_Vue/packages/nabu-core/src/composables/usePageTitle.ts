import { readonly, ref } from 'vue'

// Dynamic override for the page title shown in the AppLayout inset header.
// Static titles come from route.meta.title; views with data-driven titles
// (e.g. "Invoice 2426455") call setPageTitle once their data is loaded.
// AppLayout resets the override on every navigation.
const override = ref<string | null>(null)

export function usePageTitle() {
	function setPageTitle(title: string | null) {
		override.value = title
	}

	return {
		pageTitleOverride: readonly(override),
		setPageTitle,
	}
}
