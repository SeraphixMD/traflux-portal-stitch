import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'

import DateInput from './DateInput.vue'

const meta = {
	title: 'UI/DateInput',
	component: DateInput,
	tags: ['autodocs'],
	argTypes: {
		disabled: { control: 'boolean' },
	},
} satisfies Meta<typeof DateInput>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {
	render: (args) => ({
		components: { DateInput },
		setup() {
			const value = ref<string | null>(null)
			return { args, value }
		},
		template: '<DateInput v-bind="args" v-model="value" class="max-w-xs" />',
	}),
}

export const WithValue: Story = {
	render: (args) => ({
		components: { DateInput },
		setup() {
			const value = ref('2026-06-09')
			return { args, value }
		},
		template: '<DateInput v-bind="args" v-model="value" class="max-w-xs" />',
	}),
}

export const Disabled: Story = {
	render: (args) => ({
		components: { DateInput },
		setup() {
			const value = ref('2026-06-09')
			return { args, value }
		},
		template: '<DateInput v-bind="args" v-model="value" class="max-w-xs" />',
	}),
	args: { disabled: true },
}
