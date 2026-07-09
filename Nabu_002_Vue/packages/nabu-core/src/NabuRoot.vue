<script setup lang="ts">
import { computed, watch, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

import Toaster from '@/components/common/Toaster.vue'
import AppLayout from '@/layouts/AppLayout.vue'
import GuestLayout from '@/layouts/GuestLayout.vue'
import type { BrandConfig, NavSection } from '@/layouts/types'
import { useAppStore } from '@/stores/app'

const props = withDefaults(defineProps<{
	nav?: NavSection[]
	brand?: BrandConfig
	guestPlatformName?: string | null
	/** App-supplied sidebar footer (context switcher / user / logout). */
	sidebarFooter?: Component | null
	/** Forwarded to AppLayout — classes for the div wrapping the routed view. */
	contentClass?: string
}>(), {
	nav: () => [],
	brand: () => ({}),
	guestPlatformName: null,
	sidebarFooter: null,
	contentClass: undefined,
})

const route = useRoute()
const appStore = useAppStore()
const { locale } = useI18n()

const isGuest = computed(() => route.meta.layout === 'guest')

watch(
	() => appStore.locale,
	(value) => {
		if (locale.value !== value) {
			locale.value = value
		}
	},
	{ immediate: true },
)
</script>

<template>
	<GuestLayout v-if="isGuest" :brand="props.brand" :platform-name="props.guestPlatformName">
		<RouterView />
	</GuestLayout>
	<AppLayout v-else :nav="props.nav" :brand="props.brand" :content-class="props.contentClass">
		<template v-if="props.sidebarFooter" #sidebar-footer>
			<component :is="props.sidebarFooter" />
		</template>
		<RouterView />
	</AppLayout>
	<Toaster />
</template>
