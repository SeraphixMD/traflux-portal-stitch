import type { Meta, StoryObj } from '@storybook/vue3'

import Input from '@/components/ui/input/Input.vue'

import Label from './Label.vue'

const meta = {
	title: 'UI/Label',
	component: Label,
	tags: ['autodocs'],
} satisfies Meta<typeof Label>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
	render: () => ({
		components: { Label, Input },
		template: `
			<div class="grid w-full max-w-xs gap-2">
				<Label for="email">Email</Label>
				<Input id="email" placeholder="you@example.com" />
			</div>
		`,
	}),
}
