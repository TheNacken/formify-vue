<script setup lang="ts">
import { CheckIcon } from './icons'
import { computed } from 'vue'
import type { Size } from './model/size.ts'

const model = defineModel<boolean | string[]>({ default: false })

const props = withDefaults(
  defineProps<{
    name: string
    value: string
    inputId: string
    size?: keyof Size
    variant?: 'checkbox' | 'pill'
    disabled?: boolean
    error?: string
  }>(),
  {
    size: 'md',
    variant: 'checkbox',
    disabled: false,
  },
)

const sizes: Size = {
  sm: 'size-3',
  md: 'size-5',
  lg: 'size-7',
  xl: 'size-9',
}

const size = computed(() => sizes[props.size])

const isChecked = computed(() =>
  Array.isArray(model.value) ? model.value.includes(props.value) : Boolean(model.value),
)

const onChange = (e: Event) => {
  if (props.disabled) return
  const target = e.target as HTMLInputElement
  const checked = target.checked

  if (Array.isArray(model.value)) {
    if (checked) {
      if (!model.value.includes(props.value)) {
        model.value = [...model.value, props.value]
      }
    } else {
      model.value = model.value.filter((v) => v !== props.value)
    }
  } else {
    model.value = checked
  }
}
</script>

<template>
  <div class="inline-flex flex-col">
    <label
      :for="props.inputId"
      :class="[
        'inline-flex items-center gap-2 transition-colors select-none',
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
        variant === 'pill'
          ? isChecked
            ? 'rounded-lg border border-[var(--formify-primary,#2563eb)] bg-[var(--formify-primary,#2563eb)] px-3 py-2 text-xs font-medium text-[var(--formify-primary-foreground,#ffffff)] shadow-xs'
            : 'rounded-lg border border-[var(--formify-border,#cbd5e1)] bg-[var(--formify-bg,#ffffff)] px-3 py-2 text-xs font-medium text-[var(--formify-text,#0f172a)] hover:border-[var(--formify-border-focus,#2563eb)]'
          : 'text-sm text-[var(--formify-text,#0f172a)]',
      ]"
    >
      <span class="relative flex shrink-0 items-center" :class="size">
        <input
          :name="props.name"
          :value="props.value"
          :id="props.inputId"
          type="checkbox"
          :checked="isChecked"
          :disabled="disabled"
          :aria-invalid="Boolean(error)"
          @change="onChange"
          class="cursor-pointer appearance-none rounded border transition-colors disabled:cursor-not-allowed"
          :class="[
            size,
            error
              ? 'border-[var(--formify-error,#dc2626)] checked:border-[var(--formify-error,#dc2626)] checked:bg-[var(--formify-error,#dc2626)]'
              : variant === 'pill'
                ? 'border-current/40 checked:border-white/70 checked:bg-white/20'
                : 'border-[var(--formify-border,#cbd5e1)] checked:border-[var(--formify-primary,#2563eb)] checked:bg-[var(--formify-primary,#2563eb)]',
          ]"
        />
        <span class="pointer-events-none absolute inset-0 flex items-center justify-center">
          <CheckIcon v-if="isChecked" :class="size" class="text-white" />
        </span>
      </span>
      <span v-if="$slots.default" class="leading-tight">
        <slot />
      </span>
    </label>

    <p v-if="error" class="mt-1 text-xs text-[var(--formify-error,#dc2626)]">
      {{ error }}
    </p>
  </div>
</template>
