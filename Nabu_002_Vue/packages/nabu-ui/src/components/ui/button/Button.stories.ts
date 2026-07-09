import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'

import Button from './Button.vue'

const meta = {
	title: 'UI/Button',
	component: Button,
	tags: ['autodocs'],
	argTypes: {
		variant: {
			control: 'select',
			options: ['default', 'outline', 'secondary', 'ghost'],
		},
		size: {
			control: 'select',
			options: ['default', 'sm', 'lg', 'icon'],
		},
	},
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {
	render: (args) => ({
		components: { Button },
		setup: () => ({ args }),
		template: '<Button v-bind="args">Primary</Button>',
	}),
	args: { variant: 'default' },
}

export const Outline: Story = {
	render: (args) => ({
		components: { Button },
		setup: () => ({ args }),
		template: '<Button v-bind="args">Outline</Button>',
	}),
	args: { variant: 'outline' },
}

export const Ghost: Story = {
	render: (args) => ({
		components: { Button },
		setup: () => ({ args }),
		template: '<Button v-bind="args">Ghost</Button>',
	}),
	args: { variant: 'ghost' },
}

export const Secondary: Story = {
	render: (args) => ({
		components: { Button },
		setup: () => ({ args }),
		template: '<Button v-bind="args">Secondary</Button>',
	}),
	args: { variant: 'secondary' },
}

export const Small: Story = {
	render: (args) => ({
		components: { Button },
		setup: () => ({ args }),
		template: '<Button v-bind="args">Small</Button>',
	}),
	args: { size: 'sm' },
}

export const Large: Story = {
	render: (args) => ({
		components: { Button },
		setup: () => ({ args }),
		template: '<Button v-bind="args">Large</Button>',
	}),
	args: { size: 'lg' },
}

export const OnClick: Story = {
	render: (args) => ({
		components: { Button },
		setup() {
			const clickCount = ref(0)

			function onClick() {
				clickCount.value++
			}

			return { args, clickCount, onClick }
		},
		template: `
			<div class="flex flex-col items-start gap-3">
				<Button v-bind="args" @click="onClick">Click me</Button>
				<p class="text-sm text-muted-foreground">Clicked {{ clickCount }} time(s)</p>
			</div>
		`,
	}),
	args: { variant: 'default' },
}
