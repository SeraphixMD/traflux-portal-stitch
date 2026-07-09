import type { Meta, StoryObj } from '@storybook/vue3'

import ExternalIdsList from './ExternalIdsList.vue'

const meta = {
	title: 'Common/ExternalIdsList',
	component: ExternalIdsList,
	tags: ['autodocs'],
} satisfies Meta<typeof ExternalIdsList>

export default meta
type Story = StoryObj<typeof meta>

export const WithEntries: Story = {
	render: () => ({
		components: { ExternalIdsList },
		setup: () => ({
			ids: [
				{ type: 'SAP', value: '100234' },
				{ type: 'CRM', value: 'acme-42' },
				'legacy-id-991',
			],
		}),
		template: '<ExternalIdsList :ids="ids" />',
	}),
}

export const Empty: Story = {
	render: () => ({
		components: { ExternalIdsList },
		template: '<ExternalIdsList />',
	}),
}
