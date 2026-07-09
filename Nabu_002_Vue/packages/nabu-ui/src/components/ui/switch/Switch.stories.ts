import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'

import Switch from './Switch.vue'

const meta = {
	title: 'UI/Switch',
	component: Switch,
	tags: ['autodocs'],
	argTypes: {
		disabled: { control: 'boolean' },
	},
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = {
	render: (args) => ({
		components: { Switch },
		setup() {
			const value = ref(false)
			return { args, value }
		},
		template: '<Switch v-bind="args" v-model="value" />',
	}),
}

export const On: Story = {
	render: (args) => ({
		components: { Switch },
		setup() {
			const value = ref(true)
			return { args, value }
		},
		template: '<Switch v-bind="args" v-model="value" />',
	}),
}

export const Disabled: Story = {
	render: (args) => ({
		components: { Switch },
		setup() {
			const value = ref(true)
			return { args, value }
		},
		template: '<Switch v-bind="args" v-model="value" />',
	}),
	args: { disabled: true },
}
