import { Agent } from 'node:https'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type ProxyOptions } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

const backend = 'https://portal.dev.traflux.cubitec.be'

// The backend silently drops idle keep-alive connections; Node's default agent
// (keep-alive on) then sends the next request over a dead socket and it hangs
// until the kernel times out. Fresh connections per request avoid the wedge.
const agent = new Agent({ keepAlive: false })

// The backend sets Secure cross-site cookies (Device-*, Remember); rewrite them so the
// browser accepts and returns them on http://localhost during development.
const rewriteSetCookie: ProxyOptions['configure'] = (proxy) => {
	proxy.on('proxyRes', (proxyRes) => {
		const cookies = proxyRes.headers['set-cookie']
		if (cookies) {
			proxyRes.headers['set-cookie'] = cookies.map((cookie) => cookie
				.replace(/;\s*domain=[^;]+/gi, '')
				.replace(/;\s*samesite=none/gi, '; SameSite=Lax')
				.replace(/;\s*secure/gi, ''))
		}
	})
}

export default defineConfig({
	plugins: [vue(), tailwindcss()],
	resolve: {
		alias: {
			'@': fileURLToPath(new URL('./src', import.meta.url)),
		},
		// The linked @cubitec packages resolve their peers in their own workspace;
		// dedupe so the app and the packages share one instance of each.
		dedupe: ['vue', 'pinia', 'vue-router', 'vue-i18n'],
	},
	server: {
		port: 5173,
		strictPort: true,
		proxy: {
			'/api': { target: backend, changeOrigin: true, agent, proxyTimeout: 30_000, configure: rewriteSetCookie },
			'/environment.json': { target: backend, changeOrigin: true, agent, proxyTimeout: 30_000 },
		},
	},
})
