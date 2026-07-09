import { http, HttpResponse } from 'msw'

// In-memory session toggled by the mock login/logout endpoints.
let session: { token: string } | null = null

type CanPermission = { name?: string | null; context?: string | null; serviceContext?: string | null }

export const handlers = [
	// Device registration (best-effort, no body)
	http.post('/api/otr/security/device/register', () => HttpResponse.json({})),

	// Login — issues a mock bearer token
	http.post('/api/otr/security/user/login', async () => {
		session = { token: 'mock.jwt.token' }
		return HttpResponse.json({ token: session.token, roles: ['user'] })
	}),

	// Remember — only succeeds if there is an active mock session
	http.post('/api/otr/security/user/remember', () => {
		if (!session) {
			return new HttpResponse(null, { status: 401 })
		}
		return HttpResponse.json({ token: session.token })
	}),

	// Logout
	http.post('/api/otr/security/user/logout', () => {
		session = null
		return HttpResponse.json({})
	}),

	// Permission check — grant everything that's requested
	http.post('/api/otr/security/can', async ({ request }) => {
		const body = (await request.json().catch(() => ({}))) as { permissions?: CanPermission[] }
		return HttpResponse.json({ allowed: body.permissions ?? [], disallowed: [] })
	}),

	// Runtime environment — preloaded masterdata (legacy pagebuilder source)
	http.get('/environment', () => HttpResponse.json({
		scheme: 'http',
		host: 'localhost',
		root: '/',
		cookiePath: '/',
		development: true,
		data: [{
			type: 'masterdata',
			content: {
				categories: [{
					id: 'language',
					name: 'language',
					entries: [
						{ id: 'lang-nl', name: 'nl-BE', title: 'Nederlands' },
						{ id: 'lang-en', name: 'en', title: 'English' },
					],
				}],
			},
		}],
	})),

	// Pagebuilder configuration — enabled features come from here (matches legacy)
	http.get('/api/otr/page/configuration', () =>
		HttpResponse.json({ enabledFeatures: ['COLLECTION', 'ROUTE'] })),

	// Feature catalog
	http.get('/api/otr/page/feature', () =>
		HttpResponse.json({ enabled: [{ name: 'COLLECTION' }, { name: 'ROUTE' }] })),

	// Backend translations (none for the playground)
	http.get('/api/otr/translation', () => HttpResponse.json({ translations: [] })),
]
