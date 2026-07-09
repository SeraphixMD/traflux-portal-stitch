import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'

import Stepper from './Stepper.vue'
import StepperDescription from './StepperDescription.vue'
import StepperIndicator from './StepperIndicator.vue'
import StepperItem from './StepperItem.vue'
import StepperSeparator from './StepperSeparator.vue'
import StepperTitle from './StepperTitle.vue'
import StepperTrigger from './StepperTrigger.vue'

const meta = {
	title: 'UI/Stepper',
	component: Stepper,
	tags: ['autodocs'],
} satisfies Meta<typeof Stepper>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
	render: () => ({
		components: {
			Stepper,
			StepperDescription,
			StepperIndicator,
			StepperItem,
			StepperSeparator,
			StepperTitle,
			StepperTrigger,
		},
		setup() {
			const step = ref(1)
			return { step }
		},
		template: `
			<Stepper v-model="step" class="w-full max-w-md">
				<StepperItem :step="1" class="basis-1/3">
					<StepperTrigger>
						<StepperIndicator>1</StepperIndicator>
						<div class="flex flex-col items-start text-left">
							<StepperTitle>Account</StepperTitle>
							<StepperDescription>Create your account</StepperDescription>
						</div>
					</StepperTrigger>
					<StepperSeparator class="mx-2 h-px flex-1" />
				</StepperItem>
				<StepperItem :step="2" class="basis-1/3">
					<StepperTrigger>
						<StepperIndicator>2</StepperIndicator>
						<div class="flex flex-col items-start text-left">
							<StepperTitle>Profile</StepperTitle>
							<StepperDescription>Enter your details</StepperDescription>
						</div>
					</StepperTrigger>
					<StepperSeparator class="mx-2 h-px flex-1" />
				</StepperItem>
				<StepperItem :step="3" class="basis-1/3">
					<StepperTrigger>
						<StepperIndicator>3</StepperIndicator>
						<div class="flex flex-col items-start text-left">
							<StepperTitle>Review</StepperTitle>
							<StepperDescription>Confirm and submit</StepperDescription>
						</div>
					</StepperTrigger>
				</StepperItem>
			</Stepper>
		`,
	}),
}
