import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'

import Checkbox from './Checkbox.vue'

const meta = {
	title: 'UI/Checkbox',
	component: Checkbox,
	tags: ['autodocs'],
	argTypes: {
		disabled: { control: 'boolean' },
	},
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Unchecked: Story = {
	render: (args) => ({
		components: { Checkbox },
		setup() {
			const value = ref(false)
			return { args, value }
		},
		template: '<Checkbox v-bind="args" v-model="value" />',
	}),
}

export const Checked: Story = {
	render: (args) => ({
		components: { Checkbox },
		setup() {
			const value = ref(true)
			return { args, value }
		},
		template: '<Checkbox v-bind="args" v-model="value" />',
	}),
}

export const Disabled: Story = {
	render: (args) => ({
		components: { Checkbox },
		setup() {
			const value = ref(true)
			return { args, value }
		},
		template: '<Checkbox v-bind="args" v-model="value" />',
	}),
	args: { disabled: true },
}
