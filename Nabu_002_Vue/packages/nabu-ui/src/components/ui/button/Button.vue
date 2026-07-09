<script setup lang="ts">
import type { PrimitiveProps } from "reka-ui"
import type { HTMLAttributes } from "vue"
import type { ButtonVariants } from "."
import { computed, ref, watch } from "vue"
import { Primitive } from "reka-ui"
import { cn } from "@/lib/utils"
import { buttonVariants } from "."

interface Props extends PrimitiveProps {
  variant?: ButtonVariants["variant"]
  size?: ButtonVariants["size"]
  class?: HTMLAttributes["class"]
  /**
   * nabu addition: swaps the label for a centered spinner while keeping the
   * button's pre-loading footprint. Not supported together with `as-child`.
   */
  loading?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  as: "button",
  loading: false,
  disabled: false,
})

// Lock the pre-loading width so the spinner swap never changes the footprint.
const buttonRef = ref<InstanceType<typeof Primitive> | null>(null)
const lockedWidth = ref<string | null>(null)

watch(() => props.loading, (loading) => {
  const el = buttonRef.value?.$el as HTMLElement | undefined
  if (loading && el && el.offsetWidth > 0) {
    lockedWidth.value = `${el.offsetWidth}px`
  }
  else {
    lockedWidth.value = null
  }
})

const className = computed(() => cn(
  buttonVariants({ variant: props.variant, size: props.size }),
  props.class,
  // the spinner always centers, even when the content is aligned differently
  props.loading && "justify-center",
))
</script>

<template>
  <Primitive
    ref="buttonRef"
    data-slot="button"
    :data-variant="variant"
    :data-size="size"
    :as="as"
    :as-child="asChild"
    :class="className"
    :style="lockedWidth ? { width: lockedWidth } : undefined"
    :disabled="disabled || loading ? true : undefined"
    :aria-busy="loading ? 'true' : undefined"
  >
    <template v-if="!asChild">
      <svg
        v-if="loading"
        class="size-4 animate-spin"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
      </svg>
      <span :class="loading ? 'sr-only' : 'contents'">
        <slot />
      </span>
    </template>
    <slot v-else />
  </Primitive>
</template>
