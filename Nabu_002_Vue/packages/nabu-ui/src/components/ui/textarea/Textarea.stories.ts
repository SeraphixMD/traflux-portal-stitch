import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'

import Textarea from './Textarea.vue'

const meta = {
	title: 'UI/Textarea',
	component: Textarea,
	tags: ['autodocs'],
	argTypes: {
		rows: { control: 'number' },
	},
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
	render: (args) => ({
		components: { Textarea },
		setup() {
			const value = ref('')
			return { args, value }
		},
		template: '<Textarea v-bind="args" v-model="value" placeholder="Write something…" class="max-w-sm" />',
	}),
}

export const WithValue: Story = {
	render: (args) => ({
		components: { Textarea },
		setup() {
			const value = ref('A longer piece of text that spans multiple lines.')
			return { args, value }
		},
		template: '<Textarea v-bind="args" v-model="value" class="max-w-sm" />',
	}),
	args: { rows: 4 },
}
