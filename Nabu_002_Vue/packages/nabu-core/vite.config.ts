import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const external = [
	'vue',
	'vue-router',
	'vue-i18n',
	'pinia',
	'@cubitec/nabu-ui',
	'radix-vue',
	'lucide-vue-next',
]

export default defineConfig({
	plugins: [vue()],
	resolve: {
		alias: {
			'@': fileURLToPath(new URL('./src', import.meta.url)),
		},
	},
	build: {
		lib: {
			entry: {
				index: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
				'client/index': fileURLToPath(new URL('./src/client/index.ts', import.meta.url)),
			},
			formats: ['es'],
		},
		rollupOptions: {
			external: (id) => external.includes(id) || external.some((dep) => id.startsWith(`${dep}/`)),
			output: {
				entryFileNames: '[name].js',
				chunkFileNames: 'chunks/[name]-[hash].js',
			},
		},
		emptyOutDir: true,
	},
})
