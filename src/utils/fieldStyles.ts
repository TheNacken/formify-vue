export type LabelVariant = 'floating' | 'top'

export interface FieldBoxStyleOptions {
  error?: string
  disabled?: boolean
  clickable?: boolean
}

/**
 * Builds consistent Tailwind classes for bordered input containers across
 * TextInput, NumberInput, Select, and MultipleSelect.
 */
export function getFieldBoxClasses({
  error,
  disabled = false,
  clickable = true,
}: FieldBoxStyleOptions): string[] {
  return [
    'relative w-full rounded-lg border bg-[var(--formify-bg,#ffffff)] px-3 py-2 text-sm text-[var(--formify-text,#0f172a)] transition-colors',
    error
      ? 'border-[var(--formify-error,#dc2626)] focus-within:border-[var(--formify-error,#dc2626)] focus-within:ring-2 focus-within:ring-[var(--formify-error,#dc2626)]/15'
      : 'border-[var(--formify-border,#cbd5e1)] focus-within:border-[var(--formify-border-focus,#2563eb)] focus-within:ring-2 focus-within:ring-[var(--formify-border-focus,#2563eb)]/15',
    disabled
      ? 'cursor-not-allowed bg-[var(--formify-surface-muted,#f1f5f9)] opacity-60'
      : clickable
        ? 'cursor-text'
        : 'cursor-pointer',
  ]
}
