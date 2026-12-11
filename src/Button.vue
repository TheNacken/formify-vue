<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    label?: string
    type?: 'button' | 'submit' | 'reset'
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    loading?: boolean
  }>(),
  {
    type: 'button',
    variant: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
  },
)

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()

const variantClasses: Record<'primary' | 'secondary' | 'outline' | 'ghost', string> = {
  primary:
    'border border-[var(--formify-primary,#2563eb)] bg-[var(--formify-primary,#2563eb)] text-[var(--formify-primary-foreground,#ffffff)] shadow-xs hover:opacity-90',
  secondary:
    'border border-[var(--formify-border,#cbd5e1)] bg-[var(--formify-surface-muted,#f1f5f9)] text-[var(--formify-text,#0f172a)] hover:bg-slate-200',
  outline:
    'border border-[var(--formify-border,#cbd5e1)] bg-[var(--formify-bg,#ffffff)] text-[var(--formify-text,#0f172a)] hover:border-[var(--formify-border-focus,#2563eb)]',
  ghost:
    'border border-transparent bg-transparent text-[var(--formify-text,#0f172a)] hover:bg-[var(--formify-surface-muted,#f1f5f9)]',
}

const sizeClasses: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-base',
}

const buttonClasses = computed(() => [
  'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition focus:ring-2 focus:ring-[var(--formify-border-focus,#2563eb)]/30 focus:outline-none',
  variantClasses[props.variant],
  sizeClasses[props.size],
  props.disabled || props.loading ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
])

const onClick = (event: MouseEvent) => {
  if (props.disabled || props.loading) return
  emit('click', event)
}
</script>

<template>
  <button :type="type" :disabled="disabled || loading" :class="buttonClasses" @click="onClick">
    <slot>{{ label }}</slot>
  </button>
</template>
