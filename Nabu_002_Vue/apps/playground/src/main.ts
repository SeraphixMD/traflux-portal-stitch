import { createNabuApp } from '@cubitec/nabu-core'

import { messages } from '@/messages'
import { nav } from '@/nav'
import { router } from '@/router'
import './style.css'

async function bootstrap() {
	// Stub the Nabu platform endpoints so core runs with no live backend.
	const { worker } = await import('@/mocks/browser')
	await worker.start({ onUnhandledRequest: 'bypass' })

	await createNabuApp({
		router,
		messages,
		nav,
		brand: { title: 'app.title', to: '/dashboard' },
		guestPlatformName: 'Nabu Playground',
	})
}

void bootstrap()
