<script setup lang="ts">
import { computed, useAttrs, useId } from 'vue'
import { ArrowDropDownIcon } from './icons'
import InputLabel from './InputLabel.vue'
import { getFieldBoxClasses, type LabelVariant } from './utils/fieldStyles'

defineOptions({ inheritAttrs: false })

interface Option {
  name: string
  value: string
}

const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    options: Option[]
    inputId?: string
    placeholder?: string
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

const attrs = useAttrs()
const generatedId = useId()
const resolvedId = computed(() => props.inputId || `formify-select-${generatedId}`)

const passthroughAttrs = computed(() => {
  const { class: _class, ...rest } = attrs
  return rest
})

const boxClasses = computed(() =>
  getFieldBoxClasses({
    error: props.error,
    disabled: props.disabled,
    clickable: false,
  }),
)
</script>

<template>
  <div class="block w-full" :class="attrs.class">
    <InputLabel
      v-if="labelVariant === 'top' && $slots.default"
      :inputId="resolvedId"
      variant="top"
      :error="Boolean(error)"
    >
      <slot />
    </InputLabel>

    <div :class="[boxClasses, labelVariant === 'floating' && $slots.default ? 'mt-2.5' : '']">
      <InputLabel
        v-if="labelVariant === 'floating' && $slots.default"
        :inputId="resolvedId"
        variant="floating"
        :error="Boolean(error)"
      >
        <slot />
      </InputLabel>

      <div class="relative flex items-center">
        <select
          :id="resolvedId"
          v-model="model"
          :disabled="disabled"
          :aria-invalid="Boolean(error)"
          v-bind="passthroughAttrs"
          style="-webkit-appearance: none; -moz-appearance: none; appearance: none"
          class="w-full cursor-pointer appearance-none bg-transparent pr-7 text-inherit outline-none disabled:cursor-not-allowed"
        >
          <option v-if="placeholder" disabled value="">
            {{ placeholder }}
          </option>
          <option v-for="option in props.options" :key="option.value" :value="option.value">
            {{ option.name }}
          </option>
        </select>

        <span
          aria-hidden="true"
          class="pointer-events-none absolute top-1/2 right-0 flex -translate-y-1/2 items-center text-[var(--formify-muted,#6b7280)]"
        >
          <ArrowDropDownIcon />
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
