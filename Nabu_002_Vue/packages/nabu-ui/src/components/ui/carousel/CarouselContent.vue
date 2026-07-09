<script setup lang="ts">
import type { WithClassAsProps } from './interface'

import { cn } from '@/lib/utils'

import { useCarousel } from './useCarousel'

const props = defineProps<WithClassAsProps>()

const carousel = useCarousel()
</script>

<template>
	<div
		:ref="carousel.carouselRef"
		data-slot="carousel-content"
		class="overflow-hidden"
	>
		<div
			:class="cn(
				'flex',
				carousel.orientation === 'horizontal' ? '-ml-4' : '-mt-4 flex-col',
				props.class,
			)"
		>
			<slot />
		</div>
	</div>
</template>
