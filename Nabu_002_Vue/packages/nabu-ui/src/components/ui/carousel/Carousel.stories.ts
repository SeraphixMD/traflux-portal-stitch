import type { Meta, StoryObj } from '@storybook/vue3'

import Carousel from './Carousel.vue'
import CarouselContent from './CarouselContent.vue'
import CarouselItem from './CarouselItem.vue'
import CarouselNext from './CarouselNext.vue'
import CarouselPrevious from './CarouselPrevious.vue'

const meta = {
	title: 'UI/Carousel',
	component: Carousel,
	tags: ['autodocs'],
} satisfies Meta<typeof Carousel>

export default meta
type Story = StoryObj<typeof meta>

const slides = [1, 2, 3, 4, 5]

export const Default: Story = {
	render: () => ({
		components: { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious },
		setup: () => ({ slides }),
		template: `
			<Carousel class="mx-auto w-full max-w-xs">
				<CarouselContent>
					<CarouselItem v-for="slide in slides" :key="slide">
						<div class="flex aspect-square items-center justify-center rounded-md border p-6 text-2xl font-semibold">
							{{ slide }}
						</div>
					</CarouselItem>
				</CarouselContent>
				<CarouselPrevious />
				<CarouselNext />
			</Carousel>
		`,
	}),
}
