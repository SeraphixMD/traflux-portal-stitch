import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'

import PaginationBar from './PaginationBar.vue'

const meta = {
	title: 'Common/PaginationBar',
	component: PaginationBar,
	tags: ['autodocs'],
} satisfies Meta<typeof PaginationBar>

export default meta
type Story = StoryObj<typeof meta>

export const MiddlePage: Story = {
	render: () => ({
		components: { PaginationBar },
		setup() {
			const current = ref(2)
			const total = ref(5)

			function previous() {
				current.value = Math.max(1, current.value - 1)
			}

			function next() {
				current.value = Math.min(total.value, current.value + 1)
			}

			return { current, total, previous, next }
		},
		template: `
			<PaginationBar
				:has-previous="current > 1"
				:has-next="current < total"
				:current="current"
				:total="total"
				@previous="previous"
				@next="next"
			/>
		`,
	}),
}

export const FirstPage: Story = {
	render: () => ({
		components: { PaginationBar },
		template: `
			<PaginationBar
				:has-previous="false"
				:has-next="true"
				:current="1"
				:total="5"
			/>
		`,
	}),
}

export const LastPage: Story = {
	render: () => ({
		components: { PaginationBar },
		template: `
			<PaginationBar
				:has-previous="true"
				:has-next="false"
				:current="5"
				:total="5"
			/>
		`,
	}),
}
