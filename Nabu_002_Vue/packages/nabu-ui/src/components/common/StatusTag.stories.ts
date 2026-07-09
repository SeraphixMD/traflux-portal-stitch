import type { Meta, StoryObj } from '@storybook/vue3'

import StatusTag from './StatusTag.vue'

const meta = {
	title: 'Common/StatusTag',
	component: StatusTag,
	tags: ['autodocs'],
	argTypes: {
		variant: {
			control: 'select',
			options: ['default', 'secondary', 'outline', 'success', 'warning', 'info', 'destructive'],
		},
	},
} satisfies Meta<typeof StatusTag>

export default meta
type Story = StoryObj<typeof meta>

export const AutoDetected: Story = {
	render: () => ({
		components: { StatusTag },
		template: `
			<div class="flex flex-wrap gap-2">
				<StatusTag label="Active" />
				<StatusTag label="Pending" />
				<StatusTag label="Cancelled" />
				<StatusTag label="In progress" />
			</div>
		`,
	}),
}

export const ExplicitVariant: Story = {
	render: (args) => ({
		components: { StatusTag },
		setup: () => ({ args }),
		template: '<StatusTag v-bind="args" label="Custom status" />',
	}),
	args: { variant: 'info' },
}

export const Empty: Story = {
	render: () => ({
		components: { StatusTag },
		template: '<StatusTag />',
	}),
}
