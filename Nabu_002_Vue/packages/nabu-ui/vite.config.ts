import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const external = [
	'vue',
	'vue-i18n',
	'radix-vue',
	'reka-ui',
	'@vueuse/core',
	'embla-carousel-vue',
	'lucide-vue-next',
	'@internationalized/date',
	'class-variance-authority',
	'clsx',
	'tailwind-merge',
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
			entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
			formats: ['es'],
			fileName: () => 'index.js',
		},
		rollupOptions: {
			external: (id) => external.includes(id) || external.some((dep) => id.startsWith(`${dep}/`)),
			output: {
				preserveModules: false,
			},
		},
		emptyOutDir: true,
	},
})
