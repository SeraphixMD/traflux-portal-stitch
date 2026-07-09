import type { Preview } from '@storybook/vue3'
import { setup } from '@storybook/vue3'

import i18n from "../../../packages/nabu-ui/src/test/i18n.ts"

import './preview.css'

setup((app) => {
	app.use(i18n)
})

const preview: Preview = {
	parameters: {
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i,
			},
		},
	},
}

export default preview
