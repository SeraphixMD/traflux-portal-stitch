<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import LanguageSwitcher from '@/components/common/LanguageSwitcher.vue'
import type { BrandConfig } from '@/layouts/types'

const props = defineProps<{
	brand?: BrandConfig
	/** Display name shown under the brand mark when no logo image is configured. */
	platformName?: string | null
}>()

const { t } = useI18n()

const displayName = computed(() => (
	props.platformName ?? t('auth.platformNameFallback')
))

const logoAlt = computed(() => (
	props.brand?.logoAlt ?? props.brand?.title ?? displayName.value
))
</script>

<template>
	<div class="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-muted/40 p-4 text-foreground">
		<div class="absolute right-4 top-4 z-10 w-36">
			<LanguageSwitcher :compact="false" />
		</div>
		<div
			class="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-primary/10 to-transparent"
			aria-hidden="true"
		/>
		<header class="relative mb-8 flex flex-col items-center text-center">
			<slot name="brand">
				<img
					v-if="props.brand?.logoSrc"
					:src="props.brand.logoSrc"
					:alt="logoAlt"
					class="mb-4 h-12 max-w-[220px] object-contain"
				/>
				<span
					v-else
					class="mb-4 grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20"
				>
					<svg viewBox="0 0 24 24" class="size-8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
						<path d="M5.5 9.5 8 5.2a2 2 0 0 1 3.4 0l1.6 2.7" />
						<path d="m14.5 6.5 3 .2-1.6 2.8" />
						<path d="M18.5 12.5 16 16.8a2 2 0 0 1-1.7 1H11" />
						<path d="m12.5 20.5-2.2-2 2.2-2" />
						<path d="M9.5 17.5H6a2 2 0 0 1-1.7-3l1.6-2.8" />
						<path d="m3.5 11.5.5-3 3 .8" />
					</svg>
				</span>
			</slot>
			<h1
				v-if="!props.brand?.logoSrc"
				class="text-2xl font-bold tracking-tight"
			>
				{{ displayName }}
			</h1>
		</header>
		<div class="relative w-full max-w-sm">
			<slot />
		</div>
	</div>
</template>
