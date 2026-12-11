<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import InputLabel from './InputLabel.vue'
import { getFieldBoxClasses, type LabelVariant } from './utils/fieldStyles'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    inputId: string
    type?: 'text' | 'password' | 'email' | 'url' | 'search' | 'tel'
    multiline?: boolean
    placeholder?: string
    disabled?: boolean
    error?: string
    hint?: string
    showPasswordToggle?: boolean
    labelVariant?: LabelVariant
  }>(),
  {
    type: 'text',
    multiline: false,
    disabled: false,
    showPasswordToggle: true,
    labelVariant: 'top',
  },
)

const model = defineModel<string>({ default: '' })
const attrs = useAttrs()
const inputRef = ref<HTMLInputElement | HTMLTextAreaElement | null>(null)
const passwordVisible = ref(false)

const resolvedType = computed(() => {
  if (props.type === 'password' && passwordVisible.value) {
    return 'text'
  }
  return props.type
})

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

      <div class="flex items-center gap-2">
        <textarea
          v-if="multiline"
          ref="inputRef"
          v-model="model"
          :id="inputId"
          :placeholder="placeholder"
          :disabled="disabled"
          :aria-invalid="Boolean(error)"
          v-bind="passthroughAttrs"
          class="w-full resize-none bg-transparent text-inherit outline-none placeholder:text-[var(--formify-muted,#6b7280)] disabled:cursor-not-allowed"
        />
        <input
          v-else
          ref="inputRef"
          v-model="model"
          :id="inputId"
          :type="resolvedType"
          :placeholder="placeholder"
          :disabled="disabled"
          :aria-invalid="Boolean(error)"
          v-bind="passthroughAttrs"
          class="w-full min-w-0 bg-transparent text-inherit outline-none placeholder:text-[var(--formify-muted,#6b7280)] disabled:cursor-not-allowed"
        />

        <button
          v-if="!multiline && type === 'password' && showPasswordToggle"
          type="button"
          :disabled="disabled"
          :aria-label="passwordVisible ? 'Hide password' : 'Show password'"
          class="shrink-0 cursor-pointer text-xs font-medium text-[var(--formify-primary,#2563eb)] hover:underline disabled:cursor-not-allowed"
          @click.stop="passwordVisible = !passwordVisible"
        >
          {{ passwordVisible ? 'Hide' : 'Show' }}
        </button>

        <slot name="trailing" />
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
