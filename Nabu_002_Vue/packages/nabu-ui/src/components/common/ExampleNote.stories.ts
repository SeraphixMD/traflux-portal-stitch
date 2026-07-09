import type { Meta, StoryObj } from '@storybook/vue3'

import ExampleNote from './ExampleNote.vue'

const meta = {
	title: 'Common/ExampleNote',
	component: ExampleNote,
	tags: ['autodocs'],
} satisfies Meta<typeof ExampleNote>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
	args: {
		message: 'Release pipeline smoke test — safe to remove after verifying publish.',
	},
}
