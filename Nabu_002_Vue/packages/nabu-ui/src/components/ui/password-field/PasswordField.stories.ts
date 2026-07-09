import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'

import PasswordField from './PasswordField.vue'

const meta = {
	title: 'UI/PasswordField',
	component: PasswordField,
	tags: ['autodocs'],
	argTypes: {
		disabled: { control: 'boolean' },
	},
} satisfies Meta<typeof PasswordField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
	render: (args) => ({
		components: { PasswordField },
		setup() {
			const value = ref('')
			return { args, value }
		},
		template: '<PasswordField v-bind="args" v-model="value" placeholder="Enter password" class="max-w-xs" />',
	}),
}

export const WithValue: Story = {
	render: (args) => ({
		components: { PasswordField },
		setup() {
			const value = ref('secret-password')
			return { args, value }
		},
		template: '<PasswordField v-bind="args" v-model="value" class="max-w-xs" />',
	}),
}

export const Disabled: Story = {
	render: (args) => ({
		components: { PasswordField },
		setup() {
			const value = ref('secret-password')
			return { args, value }
		},
		template: '<PasswordField v-bind="args" v-model="value" class="max-w-xs" />',
	}),
	args: { disabled: true },
}
