<script setup lang="ts">
// nabu addition: the canon login/signup blocks style inline links with bare anchor
// utility classes (`text-sm underline-offset-4 hover:underline`); the nabu class
// policy keeps look-and-feel out of pages, so that anchor pattern lives here.
// Use `as-child` to wrap a RouterLink.
import type { PrimitiveProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { Primitive } from 'reka-ui'

import { cn } from '@/lib/utils'

const props = withDefaults(defineProps<PrimitiveProps & { class?: HTMLAttributes['class'] }>(), {
	as: 'a',
})
</script>

<template>
	<Primitive
		:as="props.as"
		:as-child="props.asChild"
		:class="cn('text-sm underline-offset-4 hover:underline', props.class)"
	>
		<slot />
	</Primitive>
</template>
