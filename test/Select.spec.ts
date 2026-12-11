import { describe, it, expect } from 'vitest'
import { mount, shallowMount } from '@vue/test-utils'
import { Select } from '../src'

describe('SelectComponent', () => {
  it('renders options correctly', () => {
    const options = [
      { value: 'option1', name: 'Option 1' },
      { value: 'option2', name: 'Option 2' },
    ]

    const wrapper = shallowMount(Select, {
      props: { options },
    })

    const optionElements = wrapper.findAll('option')
    expect(optionElements.length).toBe(options.length)

    expect(optionElements[0].text()).toBe('Option 1')
    expect(optionElements[1].text()).toBe('Option 2')
  })

  it('binds inputId to both label and select and fills container width', () => {
    const options = [{ value: 'top', name: 'Top' }]
    const wrapper = mount(Select, {
      props: { options, inputId: 'sort' },
      slots: { default: 'Sort Option' },
    })

    expect(wrapper.classes()).toContain('w-full')
    expect(wrapper.find('label').attributes('for')).toBe('sort')
    expect(wrapper.find('select').attributes('id')).toBe('sort')
  })

  it('updates v-model when an option is selected', async () => {
    const options = [
      { value: 'option1', name: 'Option 1' },
      { value: 'option2', name: 'Option 2' },
    ]

    const wrapper = shallowMount(Select, {
      props: { options, modelValue: 'option1' },
    })

    const select = wrapper.find('select')
    await select.setValue('option2')

    expect(wrapper.emitted('update:modelValue')![0][0]).toBe('option2')
  })

  it('renders error message when error prop is provided', () => {
    const wrapper = shallowMount(Select, {
      props: { options: [{ value: 'top', name: 'Top' }], error: 'Required field' },
    })

    expect(wrapper.text()).toContain('Required field')
    expect(wrapper.find('select').attributes('aria-invalid')).toBe('true')
  })
})
