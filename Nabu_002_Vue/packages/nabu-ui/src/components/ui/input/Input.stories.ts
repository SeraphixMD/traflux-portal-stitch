import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'

import Input from './Input.vue'

const meta = {
	title: 'UI/Input',
	component: Input,
	tags: ['autodocs'],
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
	render: (args) => ({
		components: { Input },
		setup() {
			const value = ref('')
			return { args, value }
		},
		template: '<Input v-bind="args" v-model="value" placeholder="Type something…" class="max-w-xs" />',
	}),
}

export const WithValue: Story = {
	render: (args) => ({
		components: { Input },
		setup() {
			const value = ref('Hello world')
			return { args, value }
		},
		template: '<Input v-bind="args" v-model="value" class="max-w-xs" />',
	}),
}
