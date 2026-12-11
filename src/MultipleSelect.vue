<script setup lang="ts">
import InputLabel from './InputLabel.vue'
import { CancelIcon } from './icons'
import { ref, computed, watch, type Ref, type ModelRef, nextTick, useAttrs, useId } from 'vue'
import { getFieldBoxClasses, type LabelVariant } from './utils/fieldStyles'

defineOptions({ inheritAttrs: false })

const model: ModelRef<string[]> = defineModel<string[]>({ default: [] })

const props = withDefaults(
  defineProps<{
    inputId?: string
    autocompleteOptions?: string[]
    allowCustom?: boolean
    preventDuplicates?: boolean
    searchTerm?: string
    placeholder?: string
    disabled?: boolean
    error?: string
    hint?: string
    labelVariant?: LabelVariant
  }>(),
  {
    autocompleteOptions: () => [],
    allowCustom: true,
    preventDuplicates: true,
    searchTerm: '',
    disabled: false,
    labelVariant: 'top',
  },
)

const emit = defineEmits<(e: 'update:searchTerm', value: string) => void>()

const attrs = useAttrs()
const generatedId = useId()
const resolvedId = computed(() => props.inputId || `formify-multiselect-${generatedId}`)

const inputRef: Ref<HTMLInputElement | null> = ref(null)
const inputValue = ref(props.searchTerm)

watch(inputValue, (val) => {
  emit('update:searchTerm', val)
})
watch(
  () => props.searchTerm,
  (val) => {
    if (val !== inputValue.value) inputValue.value = val
  },
)

const isInputFocused = ref(false)
const activeIndex = ref(-1)
const optionsListRef: Ref<HTMLUListElement | null> = ref(null)

const filteredOptions = computed(() =>
  props.autocompleteOptions.filter(
    (option: string) =>
      option.toLowerCase().includes(inputValue.value.toLowerCase()) &&
      !model.value.includes(option),
  ),
)

watch([inputValue, isInputFocused, filteredOptions], () => {
  activeIndex.value = -1
})
watch(activeIndex, async (newIndex) => {
  if (newIndex < 0) return
  await nextTick()
  const list = optionsListRef.value
  if (!list) return
  const optionEl = list.children[newIndex] as HTMLElement
  if (optionEl && typeof optionEl.scrollIntoView === 'function') {
    optionEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }
})

const boxClasses = computed(() =>
  getFieldBoxClasses({
    error: props.error,
    disabled: props.disabled,
    clickable: true,
  }),
)

const addItem = (item: string) => {
  if (props.disabled) return
  const trimmedItem = item.trim()
  if (!trimmedItem) return

  if (!props.allowCustom && !props.autocompleteOptions.includes(trimmedItem)) {
    return
  }

  if (props.preventDuplicates && model.value.includes(trimmedItem)) return

  model.value = [...model.value, trimmedItem]
  inputValue.value = ''
  activeIndex.value = -1
}

const removeItem = (item: string) => {
  if (props.disabled) return
  model.value = model.value.filter((i) => i !== item)
}

const onKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    isInputFocused.value = false
    activeIndex.value = -1
    return
  }

  if (event.key === 'Backspace' && inputValue.value === '' && model.value.length > 0) {
    model.value = model.value.slice(0, -1)
    return
  }

  if (!filteredOptions.value.length) return

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      activeIndex.value = (activeIndex.value + 1) % filteredOptions.value.length
      break
    case 'ArrowUp':
      event.preventDefault()
      activeIndex.value =
        (activeIndex.value - 1 + filteredOptions.value.length) % filteredOptions.value.length
      break
    case 'Enter':
      event.preventDefault()
      if (activeIndex.value >= 0 && activeIndex.value < filteredOptions.value.length) {
        addItem(filteredOptions.value[activeIndex.value])
      } else {
        addItem(inputValue.value)
      }
      break
    default:
      activeIndex.value = -1
  }
}

const onOptionMouseDown = (item: string, event: MouseEvent) => {
  event.preventDefault()
  addItem(item)
}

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
      :inputId="resolvedId"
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
        :inputId="resolvedId"
        variant="floating"
        :error="Boolean(error)"
      >
        <slot />
      </InputLabel>

      <div class="flex flex-wrap items-center gap-1.5">
        <span
          v-for="item in model"
          :key="item"
          class="inline-flex w-fit items-center gap-1.5 rounded-md border border-[var(--formify-border,#cbd5e1)] bg-[var(--formify-surface-muted,#f1f5f9)] px-2 py-0.5 text-xs font-medium text-[var(--formify-text,#0f172a)]"
        >
          <span>{{ item }}</span>
          <button
            type="button"
            :disabled="disabled"
            :aria-label="`Remove ${item}`"
            @mousedown.prevent="removeItem(item)"
            @click.stop="removeItem(item)"
            class="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-[var(--formify-muted,#64748b)] hover:text-[var(--formify-text,#0f172a)] disabled:cursor-not-allowed"
          >
            <CancelIcon />
          </button>
        </span>

        <input
          ref="inputRef"
          v-model="inputValue"
          class="min-w-[120px] flex-1 bg-transparent py-0.5 text-sm text-inherit outline-none placeholder:text-[var(--formify-muted,#64748b)] disabled:cursor-not-allowed"
          type="text"
          :id="resolvedId"
          :placeholder="placeholder"
          :disabled="disabled"
          :aria-invalid="Boolean(error)"
          @focus="isInputFocused = true"
          @blur="isInputFocused = false"
          @keydown="onKeyDown"
          @keydown.enter.tab.prevent="addItem(inputValue)"
        />
      </div>

      <ul
        ref="optionsListRef"
        v-if="isInputFocused && filteredOptions.length"
        class="absolute top-full left-0 z-20 mt-1 max-h-48 w-full overflow-auto rounded-md border border-gray-300 bg-[var(--formify-bg,#ffffff)] shadow-lg"
      >
        <li
          v-for="(option, index) in filteredOptions"
          :key="option"
          @mousedown="onOptionMouseDown(option, $event)"
          :class="[
            'cursor-pointer px-3 py-2 text-sm hover:bg-gray-100',
            { 'bg-gray-200': index === activeIndex },
          ]"
        >
          {{ option }}
        </li>
      </ul>
    </div>

    <p v-if="error" class="mt-1 text-xs text-[var(--formify-error,#dc2626)]">
      {{ error }}
    </p>
    <p v-else-if="hint" class="mt-1 text-xs text-[var(--formify-muted,#6b7280)]">
      {{ hint }}
    </p>
  </div>
</template>
