<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import InputLabel from './InputLabel.vue'
import { getFieldBoxClasses, type LabelVariant } from './utils/fieldStyles'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    min?: number
    max?: number
    step?: number
    inputId: string
    prefix?: string
    suffix?: string
    disabled?: boolean
    error?: string
    hint?: string
    labelVariant?: LabelVariant
  }>(),
  {
    disabled: false,
    labelVariant: 'top',
  },
)

const model = defineModel<number>({ default: 0 })
const attrs = useAttrs()
const inputRef = ref<HTMLInputElement | null>(null)

const passthroughAttrs = computed(() => {
  const { class: _class, ...rest } = attrs
  return rest
})

const boxClasses = computed(() =>
  getFieldBoxClasses({
    error: props.error,
    disabled: props.disabled,
    clickable: true,
  }),
)

const focusInput = () => {
  if (!props.disabled) {
    inputRef.value?.focus()
  }
}
</script>

<template>
  <div class="w-full" :class="attrs.class">
    <InputLabel
      v-if="labelVariant === 'top' && $slots.default"
      :inputId="inputId"
      variant="top"
      :error="Boolean(error)"
    >
      <slot />
    </InputLabel>

    <div
      :class="[boxClasses, labelVariant === 'floating' && $slots.default ? 'mt-2.5' : '']"
      @click="focusInput"
    >
      <InputLabel
        v-if="labelVariant === 'floating' && $slots.default"
        :inputId="inputId"
        variant="floating"
        :error="Boolean(error)"
      >
        <slot />
      </InputLabel>

      <div class="flex items-center justify-between gap-2">
        <span v-if="prefix" class="shrink-0 text-[var(--formify-muted,#6b7280)]">
          {{ prefix }}
        </span>
        <input
          ref="inputRef"
          v-model="model"
          class="w-full min-w-0 bg-transparent text-inherit outline-none disabled:cursor-not-allowed"
          type="number"
          :min="min"
          :max="max"
          :step="step"
          :id="inputId"
          :disabled="disabled"
          :aria-invalid="Boolean(error)"
          v-bind="passthroughAttrs"
        />
        <span v-if="suffix" class="shrink-0 text-[var(--formify-muted,#6b7280)]">
          {{ suffix }}
        </span>
      </div>
    </div>

    <p v-if="error" class="mt-1 text-xs text-[var(--formify-error,#dc2626)]">
      {{ error }}
    </p>
    <p v-else-if="hint" class="mt-1 text-xs text-[var(--formify-muted,#6b7280)]">
      {{ hint }}
    </p>
  </div>
</template>
