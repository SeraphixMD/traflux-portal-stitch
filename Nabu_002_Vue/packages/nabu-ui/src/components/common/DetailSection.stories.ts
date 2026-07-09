import type { Meta, StoryObj } from '@storybook/vue3'

import DetailField from './DetailField.vue'
import DetailSection from './DetailSection.vue'
import StatusTag from './StatusTag.vue'

const meta = {
	title: 'Common/DetailSection',
	component: DetailSection,
	tags: ['autodocs'],
} satisfies Meta<typeof DetailSection>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
	render: () => ({
		components: { DetailField, DetailSection, StatusTag },
		template: `
			<DetailSection title="Overview">
				<DetailField label="Reference" value="C-1001" />
				<DetailField label="Customer" value="Acme Corp" />
				<DetailField label="Status">
					<StatusTag label="Active" />
				</DetailField>
				<DetailField label="Total" value="1,280" />
			</DetailSection>
		`,
	}),
}
