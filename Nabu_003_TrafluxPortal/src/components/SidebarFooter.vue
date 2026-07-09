<script setup lang="ts">
// Canonical TeamSwitcher + NavUser patterns (shadcn-vue sidebar-07 block).
import { Building2, Check, ChevronsUpDown, LogOut, UserRound } from '@lucide/vue'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useAuthStore, usePermissionStore } from '@cubitec/nabu-core'
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from '@cubitec/nabu-ui'

import { useSessionStore } from '@/stores/session'

const { t } = useI18n()
const router = useRouter()
const authStore = useAuthStore()
const session = useSessionStore()
const { isMobile } = useSidebar()

const initials = computed(() => (session.me?.alias ?? '').slice(0, 2).toUpperCase())

const loggingOut = ref(false)

async function onLogout() {
	loggingOut.value = true
	try {
		await authStore.logout()
		usePermissionStore().forgetPermissions()
		session.clear()
		await router.push('/login')
	}
	finally {
		loggingOut.value = false
	}
}
</script>

<template>
	<SidebarMenu>
		<SidebarMenuItem v-if="session.contexts.length > 1">
			<DropdownMenu>
				<DropdownMenuTrigger as-child>
					<SidebarMenuButton
						size="lg"
						class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
						data-testid="context-switcher"
					>
						<div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
							<Building2 class="size-4" />
						</div>
						<div class="grid flex-1 text-left text-sm leading-tight">
							<span class="truncate font-medium">{{ session.activeContext?.title || session.activeContext?.name }}</span>
							<span class="truncate text-xs">{{ t('context.switch') }}</span>
						</div>
						<ChevronsUpDown class="ml-auto size-4" />
					</SidebarMenuButton>
				</DropdownMenuTrigger>
				<DropdownMenuContent
					class="w-(--reka-dropdown-menu-trigger-width) min-w-56 rounded-lg"
					:side="isMobile ? 'bottom' : 'right'"
					align="start"
					:side-offset="4"
				>
					<DropdownMenuLabel class="text-xs text-muted-foreground">{{ t('context.label') }}</DropdownMenuLabel>
					<DropdownMenuItem
						v-for="context in session.contexts"
						:key="context.id"
						class="gap-2 p-2"
						data-testid="context-option"
						@click="session.setContext(context.id)"
					>
						{{ context.title || context.name }}
						<Check v-if="context.id === session.activeContextId" class="ml-auto size-4" />
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		</SidebarMenuItem>

		<SidebarMenuItem>
			<DropdownMenu>
				<DropdownMenuTrigger as-child>
					<SidebarMenuButton
						size="lg"
						class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
						data-testid="user-menu"
					>
						<Avatar class="size-8 rounded-lg">
							<AvatarImage v-if="session.me?.avatar" :src="session.me.avatar" />
							<AvatarFallback class="rounded-lg">{{ initials }}</AvatarFallback>
						</Avatar>
						<div class="grid flex-1 text-left text-sm leading-tight">
							<span class="truncate font-medium">{{ session.me?.alias }}</span>
						</div>
						<ChevronsUpDown class="ml-auto size-4" />
					</SidebarMenuButton>
				</DropdownMenuTrigger>
				<DropdownMenuContent
					class="w-(--reka-dropdown-menu-trigger-width) min-w-56 rounded-lg"
					:side="isMobile ? 'bottom' : 'right'"
					align="end"
					:side-offset="4"
				>
					<DropdownMenuItem data-testid="profile-link" @click="router.push('/profile')">
						<UserRound />
						{{ t('nav.profile') }}
					</DropdownMenuItem>
					<DropdownMenuItem :disabled="loggingOut" data-testid="logout" @click="onLogout">
						<LogOut />
						{{ t('nav.logout') }}
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		</SidebarMenuItem>
	</SidebarMenu>
</template>
