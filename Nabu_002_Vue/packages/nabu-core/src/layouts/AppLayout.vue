<script setup lang="ts">
// App shell built on the canonical shadcn-vue Sidebar family (see sidebar-07 /
// dashboard-01 blocks): cookie-persisted collapse, icon mode with tooltips,
// mobile sheet, cmd+b — all provided by the components.
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

import { usePageTitle } from '@/composables/usePageTitle'

import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
	Separator,
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarHeader,
	SidebarInset,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarProvider,
	SidebarRail,
	SidebarTrigger,
} from '@cubitec/nabu-ui'
import type { BrandConfig, NavSection } from '@/layouts/types'

const props = withDefaults(defineProps<{
	nav?: NavSection[]
	brand?: BrandConfig
	/** Classes for the div wrapping the routed view. Override to drop the default width cap (e.g. `h-full`). */
	contentClass?: string
}>(), {
	nav: () => [],
	brand: () => ({}),
	contentClass: 'mx-auto max-w-7xl',
})

const { t } = useI18n()
const route = useRoute()
const homeTo = props.brand.to ?? '/'

const { pageTitleOverride, setPageTitle } = usePageTitle()

// Remember each path's last full URL (query included) so breadcrumb parents
// return to a list exactly as the user left it (filters, page, …).
const lastVisited = new Map<string, string>()

watch(() => route.fullPath, () => {
	lastVisited.set(route.path, route.fullPath)
	setPageTitle(null)
}, { immediate: true })

function crumbTarget(crumb: Crumb) {
	return lastVisited.get(crumb.to) ?? crumb.to
}

// The inset header carries the current page title: a dynamic override set by the
// view (usePageTitle), else route.meta.title (i18n key), else the matching nav
// item's label, else the brand title.
const pageTitle = computed(() => {
	if (pageTitleOverride.value) {
		return pageTitleOverride.value
	}

	const metaTitle = route.meta.title
	if (typeof metaTitle === 'string') {
		return t(metaTitle)
	}

	const navItem = props.nav
		.flatMap((section) => section.items)
		.find((item) => route.path === item.to || route.path.startsWith(`${item.to}/`))
	if (navItem) {
		return t(navItem.label)
	}

	return t(props.brand.title ?? 'app.title')
})

// Nav filtered through each item's `visible` hook; sections left without items
// disappear entirely (so their separators don't render empty groups).
const visibleNav = computed(() =>
	props.nav
		.map((section) => ({ ...section, items: section.items.filter((item) => item.visible?.() ?? true) }))
		.filter((section) => section.items.length > 0),
)

// Parent crumbs declared on the route: meta.breadcrumb = [{ label: i18nKey, to: path }]
type Crumb = { label: string, to: string }

const parentCrumbs = computed<Crumb[]>(() => {
	const declared = route.meta.breadcrumb
	return Array.isArray(declared) ? declared as Crumb[] : []
})
</script>

<template>
	<SidebarProvider class="h-svh overflow-hidden">
		<Sidebar collapsible="icon">
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton as-child size="lg">
							<RouterLink :to="homeTo">
								<img
									v-if="props.brand.logoSrc"
									:src="props.brand.logoSrc"
									:alt="props.brand.logoAlt ?? t(props.brand.title ?? 'app.title')"
									class="size-8 shrink-0 rounded-lg object-contain"
								/>
								<span v-else class="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
									<svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
										<path d="M5.5 9.5 8 5.2a2 2 0 0 1 3.4 0l1.6 2.7" />
										<path d="m14.5 6.5 3 .2-1.6 2.8" />
										<path d="M18.5 12.5 16 16.8a2 2 0 0 1-1.7 1H11" />
										<path d="m12.5 20.5-2.2-2 2.2-2" />
										<path d="M9.5 17.5H6a2 2 0 0 1-1.7-3l1.6-2.8" />
										<path d="m3.5 11.5.5-3 3 .8" />
									</svg>
								</span>
								<span class="truncate text-lg font-bold tracking-tight">{{ t(props.brand.title ?? 'app.title') }}</span>
							</RouterLink>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>

			<SidebarContent>
				<SidebarGroup v-for="(section, sectionIndex) in visibleNav" :key="section.id ?? sectionIndex">
					<SidebarMenu>
						<SidebarMenuItem
							v-for="item in section.items"
							:key="item.to"
							v-feature="item.feature"
							v-can="item.can"
						>
							<RouterLink :to="item.to" custom v-slot="{ href, navigate, isActive }">
								<SidebarMenuButton as-child :is-active="isActive" :tooltip="t(item.label)">
									<a :href="href" @click="navigate">
										<component :is="item.icon" v-if="item.icon" />
										<span>{{ t(item.label) }}</span>
									</a>
								</SidebarMenuButton>
							</RouterLink>
						</SidebarMenuItem>
					</SidebarMenu>
				</SidebarGroup>
			</SidebarContent>

			<SidebarFooter v-if="$slots['sidebar-footer']">
				<slot name="sidebar-footer" />
			</SidebarFooter>

			<SidebarRail />
		</Sidebar>

		<SidebarInset class="min-w-0">
			<header class="flex h-12 shrink-0 items-center gap-2 border-b border-border px-4">
				<SidebarTrigger class="-ml-1" />
				<Separator orientation="vertical" class="mr-2 data-[orientation=vertical]:h-4" />
				<Breadcrumb>
					<BreadcrumbList>
						<template v-for="crumb in parentCrumbs" :key="crumb.to">
							<BreadcrumbItem>
								<BreadcrumbLink as-child>
									<RouterLink :to="crumbTarget(crumb)">{{ t(crumb.label) }}</RouterLink>
								</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
						</template>
						<BreadcrumbItem>
							<BreadcrumbPage class="text-base font-medium">{{ pageTitle }}</BreadcrumbPage>
						</BreadcrumbItem>
					</BreadcrumbList>
				</Breadcrumb>
				<!-- views teleport page-level actions here -->
				<div id="page-header-actions" class="ml-auto flex items-center gap-2" />
			</header>
			<div class="min-h-0 flex-1 overflow-y-auto p-6">
				<div :class="props.contentClass">
					<slot />
				</div>
			</div>
		</SidebarInset>
	</SidebarProvider>
</template>
