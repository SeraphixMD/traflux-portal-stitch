import { createNabuApp } from '@cubitec/nabu-core'

import SidebarFooter from '@/components/SidebarFooter.vue'
import { messages } from '@/messages'
import { nav } from '@/nav'
import { router } from '@/router'
import { useSessionStore } from '@/stores/session'
import './style.css'

const BOOT_TIMEOUT = 15_000

function showMaintenance() {
	const el = document.getElementById('app-loading')
	if (!el) return
	const spinner = document.getElementById('app-loading-spinner')
	if (spinner) spinner.style.display = 'none'
	const text = document.getElementById('app-loading-text')
	if (text) text.textContent = 'Het portaal is tijdelijk niet beschikbaar. Probeer het later opnieuw.'
}

try {
	await Promise.race([
		createNabuApp({
			router,
			messages,
			nav,
			brand: { title: 'app.title', to: '/' },
			guestPlatformName: 'Traflux Portal',
			sidebarFooter: SidebarFooter,
			// full width + height chain for self-scrolling list views
			contentClass: 'h-full',
			defaultLanguage: 'nl',
			getPermissionContext: () => useSessionStore().activeContextId,
		}),
		new Promise((_, reject) => setTimeout(() => reject(new Error('boot timeout')), BOOT_TIMEOUT)),
	])
}
catch {
	showMaintenance()
}
