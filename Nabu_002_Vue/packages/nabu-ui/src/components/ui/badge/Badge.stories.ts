import type { Meta, StoryObj } from '@storybook/vue3'

import Badge from './Badge.vue'

const meta = {
	title: 'UI/Badge',
	component: Badge,
	tags: ['autodocs'],
	argTypes: {
		variant: {
			control: 'select',
			options: ['default', 'secondary', 'outline', 'success', 'warning', 'info', 'destructive'],
		},
	},
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
	render: (args) => ({
		components: { Badge },
		setup: () => ({ args }),
		template: '<Badge v-bind="args">Default</Badge>',
	}),
}

export const Success: Story = {
	render: (args) => ({
		components: { Badge },
		setup: () => ({ args }),
		template: '<Badge v-bind="args">Success</Badge>',
	}),
	args: { variant: 'success' },
}

export const Warning: Story = {
	render: (args) => ({
		components: { Badge },
		setup: () => ({ args }),
		template: '<Badge v-bind="args">Warning</Badge>',
	}),
	args: { variant: 'warning' },
}

export const Destructive: Story = {
	render: (args) => ({
		components: { Badge },
		setup: () => ({ args }),
		template: '<Badge v-bind="args">Destructive</Badge>',
	}),
	args: { variant: 'destructive' },
}

export const AllVariants: Story = {
	render: () => ({
		components: { Badge },
		template: `
			<div class="flex flex-wrap gap-2">
				<Badge>Default</Badge>
				<Badge variant="secondary">Secondary</Badge>
				<Badge variant="outline">Outline</Badge>
				<Badge variant="success">Success</Badge>
				<Badge variant="warning">Warning</Badge>
				<Badge variant="info">Info</Badge>
				<Badge variant="destructive">Destructive</Badge>
			</div>
		`,
	}),
}
