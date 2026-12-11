<script setup lang="ts">
import { ref, onUnmounted, watch, computed, useId } from 'vue'

const model = defineModel<number>({ default: 0 })
const props = withDefaults(
  defineProps<{
    min?: number
    max?: number
    step?: number
    markers?: number[]
    inputId?: string
    disabled?: boolean
    showValue?: boolean
    unit?: string
    error?: string
    hint?: string
  }>(),
  {
    min: 0,
    max: 100,
    step: 1,
    markers: () => [],
    disabled: false,
    showValue: true,
    unit: '',
  },
)

const generatedId = useId()
const resolvedId = computed(() => props.inputId || `formify-slider-${generatedId}`)

const sliderRef = ref<HTMLElement | null>(null)
const isDragging = ref(false)
const isHovering = ref(false)

const clampAndStep = (value: number) => {
  const clamped = Math.min(props.max, Math.max(props.min, value))
  const stepped = Math.round(clamped / props.step) * props.step
  return Math.min(props.max, Math.max(props.min, stepped))
}

watch(
  model,
  (newVal) => {
    const stepped = clampAndStep(newVal)
    if (stepped !== newVal) model.value = stepped
  },
  { immediate: true },
)

const calculateValueFromClientX = (clientX: number) => {
  if (!sliderRef.value) return model.value
  const rect = sliderRef.value.getBoundingClientRect()
  if (rect.width <= 0) return model.value
  const rawValue = ((clientX - rect.left) / rect.width) * (props.max - props.min) + props.min
  return clampAndStep(rawValue)
}

const handleMouseMove = (event: MouseEvent) => {
  if (props.disabled) return
  model.value = calculateValueFromClientX(event.clientX)
}

const handleTouchMove = (event: TouchEvent) => {
  if (props.disabled) return
  const touch = event.touches[0] || event.changedTouches[0]
  if (!touch) return
  model.value = calculateValueFromClientX(touch.clientX)
}

const stopDragging = () => {
  isDragging.value = false
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseup', stopDragging)
  window.removeEventListener('touchmove', handleTouchMove)
  window.removeEventListener('touchend', stopDragging)
  window.removeEventListener('touchcancel', stopDragging)
}

const handleMouseDown = (event: MouseEvent) => {
  if (props.disabled) return
  isDragging.value = true
  model.value = calculateValueFromClientX(event.clientX)
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('mouseup', stopDragging)
}

const handleTouchStart = (event: TouchEvent) => {
  if (props.disabled) return
  const touch = event.touches[0]
  if (!touch) return
  isDragging.value = true
  model.value = calculateValueFromClientX(touch.clientX)
  window.addEventListener('touchmove', handleTouchMove, { passive: true })
  window.addEventListener('touchend', stopDragging)
  window.addEventListener('touchcancel', stopDragging)
}

const handleKeyDown = (event: KeyboardEvent) => {
  if (props.disabled) return
  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowUp':
      event.preventDefault()
      model.value = clampAndStep(model.value + props.step)
      break
    case 'ArrowLeft':
    case 'ArrowDown':
      event.preventDefault()
      model.value = clampAndStep(model.value - props.step)
      break
    case 'Home':
      event.preventDefault()
      model.value = props.min
      break
    case 'End':
      event.preventDefault()
      model.value = props.max
      break
  }
}

onUnmounted(stopDragging)

const percentage = computed(() => {
  const span = props.max - props.min
  if (span <= 0) return 0
  return ((model.value - props.min) / span) * 100
})

const markerPositions = computed(() => {
  const span = props.max - props.min
  if (span <= 0) return []
  return props.markers.map((marker) => ((marker - props.min) / span) * 100)
})
</script>

<template>
  <div class="w-full" :class="{ 'opacity-60': disabled }">
    <div v-if="$slots.default || showValue" class="mb-2.5 flex items-center justify-between gap-2">
      <label
        v-if="$slots.default"
        :for="resolvedId"
        class="text-xs font-medium text-[var(--formify-text,#0f172a)] select-none"
      >
        <slot />
      </label>
      <span
        v-if="showValue"
        class="ml-auto font-mono text-xs font-semibold text-[var(--formify-primary,#2563eb)] tabular-nums"
      >
        {{ model }}{{ unit }}
      </span>
    </div>

    <div class="px-2.5" :class="markers.length ? 'pb-6' : 'pb-2'">
      <div
        ref="sliderRef"
        class="formify-slider-track relative h-1.5 touch-none rounded-full bg-slate-200"
        :class="disabled ? 'cursor-not-allowed' : 'cursor-pointer'"
        @mousedown="handleMouseDown"
        @touchstart.prevent="handleTouchStart"
      >
        <div
          class="formify-slider-fill h-1.5 rounded-full bg-[var(--formify-primary,#2563eb)]"
          :style="{ width: `${percentage}%` }"
        />

        <div
          v-for="(position, index) in markerPositions"
          :key="index"
          class="pointer-events-none absolute top-[calc(100%+0.35rem)] -translate-x-1/2"
          :style="{ left: `${position}%` }"
        >
          <div class="formify-slider-tick mx-auto h-2 w-px bg-slate-300" />
          <span class="mt-0.5 block text-xs text-[var(--formify-muted,#64748b)]">
            {{ props.markers[index] }}{{ unit }}
          </span>
        </div>

        <div
          :id="resolvedId"
          role="slider"
          :tabindex="disabled ? -1 : 0"
          :aria-valuemin="min"
          :aria-valuemax="max"
          :aria-valuenow="model"
          :aria-disabled="disabled"
          class="formify-slider-thumb absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[var(--formify-primary,#2563eb)] shadow-md transition-transform hover:scale-110 focus:ring-2 focus:ring-[var(--formify-border-focus,#2563eb)] focus:outline-none"
          :class="disabled ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'"
          :style="{ left: `${percentage}%` }"
          @mouseenter="isHovering = true"
          @mouseleave="isHovering = false"
          @keydown="handleKeyDown"
        >
          <div
            v-if="isDragging || isHovering"
            class="formify-slider-tooltip absolute bottom-full left-1/2 -translate-x-1/2 -translate-y-2 rounded-md bg-slate-900 px-2 py-1 text-xs font-medium whitespace-nowrap text-white shadow-lg transition-opacity duration-200 select-none"
          >
            {{ model }}{{ unit }}
            <div
              class="absolute top-full left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-slate-900"
            />
          </div>
        </div>
      </div>
    </div>

    <p v-if="error" class="mt-1 text-xs text-[var(--formify-error,#dc2626)]">
      {{ error }}
    </p>
    <p v-else-if="hint" class="mt-1 text-xs text-[var(--formify-muted,#64748b)]">
      {{ hint }}
    </p>
  </div>
</template>
