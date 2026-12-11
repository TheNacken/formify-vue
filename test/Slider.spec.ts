import { describe, expect, it, vi } from 'vitest'
import { shallowMount } from '@vue/test-utils'
import { Slider } from '../src'

describe('SliderComponent', () => {
  it('renders correctly with default props', () => {
    const wrapper = shallowMount(Slider, {
      props: { modelValue: 50 },
    })

    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('.formify-slider-track').exists()).toBe(true)
    expect(wrapper.find('.formify-slider-fill').exists()).toBe(true)
  })

  it('clamps value within min and max', async () => {
    const wrapper = shallowMount(Slider, {
      props: { modelValue: 150, min: 0, max: 100 },
    })

    expect(wrapper.vm.model).toBe(100)
    await wrapper.setProps({ modelValue: -10 })
    expect(wrapper.vm.model).toBe(0)
  })

  it('respects step increments', async () => {
    const wrapper = shallowMount(Slider, {
      props: { modelValue: 0, min: 0, max: 10, step: 2 },
    })

    await wrapper.setProps({ modelValue: 3 })
    expect(wrapper.vm.model).toBe(4)

    await wrapper.setProps({ modelValue: 7 })
    expect(wrapper.vm.model).toBe(8)
  })

  it('updates value when dragging with mouse or touch', async () => {
    const wrapper = shallowMount(Slider, {
      props: { modelValue: 0, min: 0, max: 100 },
    })

    const slider = wrapper.find('div.cursor-pointer')
    expect(slider.exists()).toBe(true)

    vi.spyOn(slider.element, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      width: 200,
      top: 0,
      right: 200,
      bottom: 10,
      height: 10,
      x: 0,
      y: 0,
      toJSON: () => {},
    })

    await slider.trigger('mousedown', { clientX: 50 })
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 150 }))
    window.dispatchEvent(new MouseEvent('mouseup'))

    const emitted = wrapper.emitted('update:modelValue')
    expect(emitted).toBeTruthy()
    expect(emitted![0]).toEqual([25])
    expect(emitted![1]).toEqual([75])
  })

  it('updates value via keyboard arrow keys', async () => {
    const wrapper = shallowMount(Slider, {
      props: { modelValue: 20, min: 0, max: 100, step: 5 },
    })

    const handle = wrapper.find('[role="slider"]')
    await handle.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([25])

    await handle.trigger('keydown', { key: 'Home' })
    expect(wrapper.emitted('update:modelValue')![1]).toEqual([0])
  })

  it('renders markers correctly', () => {
    const markers = [0, 25, 50, 75, 100]
    const wrapper = shallowMount(Slider, {
      props: { markers, modelValue: 50 },
    })

    const markerElements = wrapper.findAll('.formify-slider-tick')
    expect(markerElements.length).toBe(markers.length)
  })

  it('shows tooltip when hovering or dragging', async () => {
    const wrapper = shallowMount(Slider, {
      props: { modelValue: 50 },
    })

    const handle = wrapper.find('.cursor-grab')
    expect(handle.exists()).toBe(true)

    await handle.trigger('mouseenter')
    expect(wrapper.find('.formify-slider-tooltip').exists()).toBe(true)

    await handle.trigger('mouseleave')
    expect(wrapper.find('.formify-slider-tooltip').exists()).toBe(false)
  })
})
