import { describe, it, expect, vi } from 'vitest'
import { mount, shallowMount } from '@vue/test-utils'
import { TextInput } from '../src'

describe('TextInputComponent', () => {
  it('renders the slot content', () => {
    const label = 'Enter text'
    const wrapper = mount(TextInput, {
      props: { inputId: 'text-input' },
      slots: { default: label },
    })
    expect(wrapper.text()).toContain(label)
  })

  it('renders a single-line input by default with the id attribute', () => {
    const wrapper = shallowMount(TextInput, {
      props: { inputId: 'text-field', placeholder: 'Type here' },
    })
    const input = wrapper.find('input')
    expect(input.exists()).toBe(true)
    expect(input.attributes('id')).toBe('text-field')
    expect(input.attributes('type')).toBe('text')
    expect(input.attributes('placeholder')).toBe('Type here')
  })

  it('supports password mode with visibility toggle', async () => {
    const wrapper = shallowMount(TextInput, {
      props: { inputId: 'secret', type: 'password' },
    })

    const input = wrapper.find('input')
    expect(input.attributes('type')).toBe('password')

    const toggle = wrapper.find('button')
    expect(toggle.exists()).toBe(true)
    await toggle.trigger('click')
    expect(wrapper.find('input').attributes('type')).toBe('text')
  })

  it('renders a textarea when multiline is true', () => {
    const wrapper = shallowMount(TextInput, {
      props: { inputId: 'text-area', multiline: true },
    })
    const textarea = wrapper.find('textarea')
    expect(textarea.exists()).toBe(true)
    expect(textarea.attributes('id')).toBe('text-area')
  })

  it('emits update:modelValue when input value changes', async () => {
    const wrapper = shallowMount(TextInput, {
      props: { inputId: 'text-input', modelValue: '' },
    })
    const input = wrapper.find('input')
    await input.setValue('Hello World')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['Hello World'])
  })

  it('focuses input when field box is clicked', async () => {
    const wrapper = mount(TextInput, {
      props: { inputId: 'focus-test' },
    })
    const inputEl = wrapper.find('input').element as HTMLInputElement
    const focusSpy = vi.spyOn(inputEl, 'focus')
    await wrapper.find('div.relative').trigger('click')
    expect(focusSpy).toHaveBeenCalled()
  })

  it('displays error message when error prop is set', () => {
    const wrapper = shallowMount(TextInput, {
      props: { inputId: 'token', error: 'Invalid token' },
    })
    expect(wrapper.text()).toContain('Invalid token')
    expect(wrapper.find('input').attributes('aria-invalid')).toBe('true')
  })
})
