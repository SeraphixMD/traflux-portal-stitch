import type { Meta, StoryObj } from '@storybook/vue3'

import StatusTag from './StatusTag.vue'
import DetailField from './DetailField.vue'

const meta = {
	title: 'Common/DetailField',
	component: DetailField,
	tags: ['autodocs'],
} satisfies Meta<typeof DetailField>

export default meta
type Story = StoryObj<typeof meta>

export const WithValue: Story = {
	render: () => ({
		components: { DetailField },
		template: '<DetailField label="Reference" value="C-1001" />',
	}),
}

export const Empty: Story = {
	render: () => ({
		components: { DetailField },
		template: '<DetailField label="Notes" />',
	}),
}

export const CustomSlot: Story = {
	render: () => ({
		components: { DetailField, StatusTag },
		template: `
			<DetailField label="Status">
				<StatusTag label="Active" />
			</DetailField>
		`,
	}),
}
