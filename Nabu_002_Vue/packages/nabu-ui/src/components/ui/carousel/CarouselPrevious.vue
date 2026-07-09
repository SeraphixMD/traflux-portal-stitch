<script setup lang="ts">
import type { WithClassAsProps } from './interface'
import { ChevronLeft } from '@lucide/vue'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { useCarousel } from './useCarousel'

const props = withDefaults(defineProps<{
	variant?: 'default' | 'outline' | 'secondary' | 'ghost'
	size?: 'default' | 'sm' | 'lg' | 'icon'
} & WithClassAsProps>(), {
	variant: 'outline',
	size: 'icon',
})

const { orientation, canScrollPrev, scrollPrev } = useCarousel()
</script>

<template>
	<Button
		data-slot="carousel-previous"
		:disabled="!canScrollPrev"
		:class="cn(
			'absolute size-8 rounded-full',
			orientation === 'horizontal'
				? 'top-1/2 -left-12 -translate-y-1/2'
				: '-top-12 left-1/2 -translate-x-1/2 rotate-90',
			props.class,
		)"
		:variant="variant"
		:size="size"
		@click="scrollPrev"
	>
		<slot>
			<ChevronLeft class="size-4" />
			<span class="sr-only">Previous Slide</span>
		</slot>
	</Button>
</template>
