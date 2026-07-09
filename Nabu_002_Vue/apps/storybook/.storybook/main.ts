import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { StorybookConfig } from '@storybook/vue3-vite'
import vue from '@vitejs/plugin-vue'

const __dirname = dirname(fileURLToPath(import.meta.url))
const repoRoot = join(__dirname, '../../..')
const nabuUiSrc = join(repoRoot, 'packages/nabu-ui/src')

const config: StorybookConfig = {
	stories: [
		`${nabuUiSrc}/**/*.stories.@(js|jsx|mjs|ts|tsx)`,
	],
	addons: [
		'@storybook/addon-docs',
	],
	framework: '@storybook/vue3-vite',
	async viteFinal(config) {
		const [{ default: tailwindcss }, { mergeConfig }] = await Promise.all([
			import('@tailwindcss/vite'),
			import('vite'),
		])

		// GitLab Pages serves project sites under /<namespace>/<project>/ — set STORYBOOK_BASE in CI.
		const base = process.env.STORYBOOK_BASE ?? '/'

		return mergeConfig(config, {
			base,
			plugins: [vue(), tailwindcss()],
			resolve: {
				alias: {
					'@': nabuUiSrc,
				},
			},
			server: {
				fs: {
					allow: [repoRoot],
				},
			},
		})
	},
}

export default config
