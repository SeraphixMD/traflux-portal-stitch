import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'

import DatePicker from './DatePicker.vue'

const meta = {
	title: 'UI/DatePicker',
	component: DatePicker,
	tags: ['autodocs'],
	argTypes: {
		disabled: { control: 'boolean' },
	},
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {
	render: (args) => ({
		components: { DatePicker },
		setup() {
			const value = ref<string | null>(null)
			return { args, value }
		},
		template: '<DatePicker v-bind="args" v-model="value" class="max-w-xs" />',
	}),
}

export const WithValue: Story = {
	render: (args) => ({
		components: { DatePicker },
		setup() {
			const value = ref('2026-06-09')
			return { args, value }
		},
		template: '<DatePicker v-bind="args" v-model="value" class="max-w-xs" />',
	}),
}

export const Disabled: Story = {
	render: (args) => ({
		components: { DatePicker },
		setup() {
			const value = ref('2026-06-09')
			return { args, value }
		},
		template: '<DatePicker v-bind="args" v-model="value" class="max-w-xs" />',
	}),
	args: { disabled: true },
}
