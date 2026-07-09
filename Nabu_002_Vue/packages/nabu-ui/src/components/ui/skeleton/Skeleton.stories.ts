import type { Meta, StoryObj } from '@storybook/vue3'

import Skeleton from './Skeleton.vue'

const meta = {
	title: 'UI/Skeleton',
	component: Skeleton,
	tags: ['autodocs'],
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
	render: () => ({
		components: { Skeleton },
		template: '<Skeleton class="h-4 w-[200px]" />',
	}),
}

export const CardPlaceholder: Story = {
	render: () => ({
		components: { Skeleton },
		template: `
			<div class="flex max-w-sm flex-col gap-3">
				<Skeleton class="h-32 w-full rounded-md" />
				<Skeleton class="h-4 w-3/4" />
				<Skeleton class="h-4 w-1/2" />
			</div>
		`,
	}),
}
