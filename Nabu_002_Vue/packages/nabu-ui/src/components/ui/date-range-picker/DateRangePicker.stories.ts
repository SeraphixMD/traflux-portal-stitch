import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'

import DateRangePicker from './DateRangePicker.vue'
import type { DateRangePreset } from './types'

const presets: DateRangePreset[] = [
	{ id: 'last7', label: 'Last 7 days', start: '2026-06-02', end: '2026-06-09' },
	{ id: 'last30', label: 'Last 30 days', start: '2026-05-10', end: '2026-06-09' },
	{ id: 'thisMonth', label: 'This month', start: '2026-06-01', end: '2026-06-09' },
]

const meta = {
	title: 'UI/DateRangePicker',
	component: DateRangePicker,
	tags: ['autodocs'],
	argTypes: {
		disabled: { control: 'boolean' },
		variant: {
			control: 'select',
			options: ['outline', 'ghost'],
		},
	},
} satisfies Meta<typeof DateRangePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {
	render: (args) => ({
		components: { DateRangePicker },
		setup() {
			const startDate = ref<string | null>(null)
			const endDate = ref<string | null>(null)
			return { args, startDate, endDate }
		},
		template: `
			<DateRangePicker
				v-bind="args"
				v-model:start-date="startDate"
				v-model:end-date="endDate"
				class="max-w-xs"
			/>
		`,
	}),
}

export const WithValue: Story = {
	render: (args) => ({
		components: { DateRangePicker },
		setup() {
			const startDate = ref('2026-06-01')
			const endDate = ref('2026-06-09')
			return { args, startDate, endDate }
		},
		template: `
			<DateRangePicker
				v-bind="args"
				v-model:start-date="startDate"
				v-model:end-date="endDate"
				class="max-w-xs"
			/>
		`,
	}),
}

export const WithPresets: Story = {
	render: (args) => ({
		components: { DateRangePicker },
		setup() {
			const startDate = ref('2026-06-02')
			const endDate = ref('2026-06-09')
			return { args, startDate, endDate, presets }
		},
		template: `
			<DateRangePicker
				v-bind="args"
				v-model:start-date="startDate"
				v-model:end-date="endDate"
				:presets="presets"
				presets-title="Quick ranges"
				class="max-w-xs"
			/>
		`,
	}),
}
