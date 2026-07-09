// Bootstrap
export { createNabuApp } from './createNabuApp'
export type { CreateNabuAppOptions, NabuBootstrapContext, NabuRouter } from './createNabuApp'
export type { PermissionContextResolver } from './keys'
export { default as NabuRoot } from './NabuRoot.vue'

// i18n
export { default as i18n, mergeMessages } from './plugins/i18n'
export type { AppMessages } from './plugins/i18n'

// Stores
export { useAuthStore } from './stores/auth'
export { usePermissionStore } from './stores/permissions'
export type { PermissionCheck } from './stores/permissions'
export { useFeatureStore } from './stores/features'
export type { FeatureRule } from './stores/features'
export { useTranslationStore } from './stores/translations'
export { useEnvironmentStore } from './stores/environment'
export type { EnvironmentParameters } from './stores/environment'
export { useToastStore } from './stores/toast'
export type { Toast, ToastVariant } from './stores/toast'
export { useAppStore } from './stores/app'

// Directives
export { canDirective } from './directives/can'
export { featureDirective } from './directives/feature'

// Components
export { default as Can } from './components/Can.vue'
export { default as Feature } from './components/Feature.vue'
export { default as Toaster } from './components/common/Toaster.vue'
export { default as LanguageSwitcher } from './components/common/LanguageSwitcher.vue'
export { default as AsyncSection } from './components/common/AsyncSection.vue'
export { default as AsyncCombobox } from './components/common/AsyncCombobox.vue'
export { default as FileUpload } from './components/common/FileUpload.vue'

// Layouts
export { default as AppLayout } from './layouts/AppLayout.vue'
export { default as GuestLayout } from './layouts/GuestLayout.vue'
export { useResolvedNav } from './layouts/resolveNavPermissions'
export type { NavItem, NavSection, BrandConfig } from './layouts/types'

// Composables
export { usePageTitle } from './composables/usePageTitle'
export { useAsync } from './composables/useAsync'
export type { AsyncStatus } from './composables/useAsync'
export { useServerList } from './composables/useServerList'
export type { ServerListFetcher } from './composables/useServerList'
export { useInfiniteList } from './composables/useInfiniteList'
export type { InfiniteListFetcher } from './composables/useInfiniteList'
export { useEditableForm } from './composables/useEditableForm'
export { useAttachmentUpload } from './composables/useAttachmentUpload'
export { useEnumeration } from './composables/useEnumeration'
export type {
	EnumerationSource,
	EnumerationOption,
	EnumerationFetchItem,
} from './composables/useEnumeration'
export { useLanguageOptions } from './composables/useLanguageOptions'
export type { LanguageOption } from './composables/useLanguageOptions'
export { useMasterdata } from './composables/useMasterdata'
export {
	preloadedMasterdataSource,
	type PreloadedMasterdataSourceOptions,
} from './composables/preloadedMasterdataSource'
export {
	masterdataFilterSource,
	type ContextMasterdataFetcher,
} from './composables/masterdataFilterSource'
export {
	LANGUAGE_MASTERDATA_CATEGORY,
	LANGUAGE_STORAGE_KEY,
	languageEntryLabel,
	toI18nLocale,
} from './locale'
export { useMasterdataStore } from './stores/masterdata'
export type { MasterdataCategory, MasterdataEntry } from './types/masterdata'
