<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { LabelVariant } from './utils/fieldStyles'

const props = withDefaults(
  defineProps<{
    inputId?: string
    variant?: LabelVariant
    error?: boolean
  }>(),
  {
    variant: 'top',
    error: false,
  },
)

const backgroundColor = ref('var(--formify-bg, #ffffff)')

onMounted(() => {
  if (props.variant !== 'floating' || !props.inputId) return

  let element = document.getElementById(props.inputId)?.parentElement
  while (element) {
    const bgColor = getComputedStyle(element).backgroundColor
    if (bgColor && bgColor !== 'rgba(0, 0, 0, 0)' && bgColor !== 'transparent') {
      backgroundColor.value = bgColor
      break
    }
    element = element.parentElement
  }
})
</script>

<template>
  <label
    v-if="variant === 'top'"
    :for="inputId"
    class="mb-1.5 block text-xs font-medium"
    :class="error ? 'text-[var(--formify-error,#dc2626)]' : 'text-[var(--formify-text,#0f172a)]'"
  >
    <slot />
  </label>
  <label
    v-else
    :for="inputId"
    :style="{ backgroundColor }"
    class="pointer-events-none absolute -top-2.5 left-2 max-w-[calc(100%-1rem)] truncate px-1 text-xs font-medium"
    :class="error ? 'text-[var(--formify-error,#dc2626)]' : 'text-[var(--formify-muted,#64748b)]'"
  >
    <slot />
  </label>
</template>
