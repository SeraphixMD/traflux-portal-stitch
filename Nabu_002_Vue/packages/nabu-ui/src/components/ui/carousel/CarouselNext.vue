<script setup lang="ts">
import type { WithClassAsProps } from './interface'
import { ChevronRight } from '@lucide/vue'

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

const { orientation, canScrollNext, scrollNext } = useCarousel()
</script>

<template>
	<Button
		data-slot="carousel-next"
		:disabled="!canScrollNext"
		:class="cn(
			'absolute size-8 rounded-full',
			orientation === 'horizontal'
				? 'top-1/2 -right-12 -translate-y-1/2'
				: '-bottom-12 left-1/2 -translate-x-1/2 rotate-90',
			props.class,
		)"
		:variant="variant"
		:size="size"
		@click="scrollNext"
	>
		<slot>
			<ChevronRight class="size-4" />
			<span class="sr-only">Next Slide</span>
		</slot>
	</Button>
</template>
