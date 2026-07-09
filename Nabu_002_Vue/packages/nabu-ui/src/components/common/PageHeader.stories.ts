import type { Meta, StoryObj } from '@storybook/vue3'

import { Button } from '@/components/ui/button'

import PageHeader from './PageHeader.vue'

const meta = {
	title: 'Common/PageHeader',
	component: PageHeader,
	tags: ['autodocs'],
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
	render: () => ({
		components: { PageHeader },
		template: '<PageHeader title="Customers" subtitle="Manage customer records and their status." />',
	}),
}

export const WithActions: Story = {
	render: () => ({
		components: { Button, PageHeader },
		template: `
			<PageHeader title="Customers" subtitle="Manage customer records and their status.">
				<template #actions>
					<Button variant="outline">Export</Button>
					<Button>Add customer</Button>
				</template>
			</PageHeader>
		`,
	}),
}
