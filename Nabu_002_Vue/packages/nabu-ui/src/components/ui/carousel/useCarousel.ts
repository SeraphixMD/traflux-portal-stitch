import type { UnwrapRefCarouselApi, CarouselEmits, CarouselProps } from './interface'
import { createInjectionState } from '@vueuse/core'
import emblaCarouselVue from 'embla-carousel-vue'
import type { Ref } from 'vue'
import { onMounted, ref } from 'vue'

export type CarouselContext = {
	carouselRef: Ref<HTMLElement | undefined>
	carouselApi: Ref<UnwrapRefCarouselApi | undefined>
	canScrollPrev: Ref<boolean>
	canScrollNext: Ref<boolean>
	scrollPrev: () => void
	scrollNext: () => void
	orientation: CarouselProps['orientation']
}

const [useProvideCarousel, useInjectCarousel] = createInjectionState(
	({
		opts,
		orientation,
		plugins,
	}: CarouselProps, emits: CarouselEmits): CarouselContext => {
		const [emblaNode, emblaApi] = emblaCarouselVue({
			...opts,
			axis: orientation === 'horizontal' ? 'x' : 'y',
		}, plugins)

		function scrollPrev() {
			emblaApi.value?.scrollPrev()
		}
		function scrollNext() {
			emblaApi.value?.scrollNext()
		}

		const canScrollNext = ref(false)
		const canScrollPrev = ref(false)

		function onSelect(api: UnwrapRefCarouselApi | undefined) {
			canScrollNext.value = api?.canScrollNext() || false
			canScrollPrev.value = api?.canScrollPrev() || false
		}

		onMounted(() => {
			if (!emblaApi.value) {
				return
			}

			emblaApi.value.on('init', onSelect)
			emblaApi.value.on('reInit', onSelect)
			emblaApi.value.on('select', onSelect)

			emits('init-api', emblaApi.value)
		})

		return {
			carouselRef: emblaNode as Ref<HTMLElement | undefined>,
			carouselApi: emblaApi as Ref<UnwrapRefCarouselApi | undefined>,
			canScrollPrev,
			canScrollNext,
			scrollPrev,
			scrollNext,
			orientation,
		}
	},
)

function useCarousel(): CarouselContext {
	const carouselState = useInjectCarousel()

	if (!carouselState) {
		throw new Error('useCarousel must be used within a <Carousel />')
	}

	return carouselState
}

export { useCarousel, useProvideCarousel }
