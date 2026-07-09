<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { cn } from "@/lib/utils"

const props = defineProps<{
  class?: HTMLAttributes["class"]
  /** nabu addition: pins the header while the table scrolls in its container. */
  sticky?: boolean
}>()
</script>

<template>
  <thead
    data-slot="table-header"
    :class="cn(
      '[&_tr]:border-b',
      props.sticky && 'sticky top-0 z-10 bg-background shadow-[0_1px_0_0_hsl(var(--border))]',
      props.class,
    )"
  >
    <slot />
  </thead>
</template>
