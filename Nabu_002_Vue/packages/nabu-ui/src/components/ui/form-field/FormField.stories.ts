import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'

import Input from '@/components/ui/input/Input.vue'

import FormField from './FormField.vue'

const meta = {
	title: 'UI/FormField',
	component: FormField,
	tags: ['autodocs'],
	argTypes: {
		required: { control: 'boolean' },
	},
} satisfies Meta<typeof FormField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
	render: (args) => ({
		components: { FormField, Input },
		setup() {
			const value = ref('')
			return { args, value }
		},
		template: `
			<FormField v-bind="args" label="Email" helper="We never share your email." class="max-w-xs">
				<Input v-model="value" placeholder="you@example.com" />
			</FormField>
		`,
	}),
}

export const Required: Story = {
	render: (args) => ({
		components: { FormField, Input },
		setup() {
			const value = ref('')
			return { args, value }
		},
		template: `
			<FormField v-bind="args" label="Name" required class="max-w-xs">
				<Input v-model="value" placeholder="Your name" />
			</FormField>
		`,
	}),
	args: { required: true },
}

export const WithError: Story = {
	render: (args) => ({
		components: { FormField, Input },
		setup() {
			const value = ref('bad-email')
			return { args, value }
		},
		template: `
			<FormField v-bind="args" label="Email" error="Enter a valid email address." class="max-w-xs">
				<Input v-model="value" />
			</FormField>
		`,
	}),
}
