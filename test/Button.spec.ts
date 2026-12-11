import { describe, expect, it } from 'vitest'
import { shallowMount } from '@vue/test-utils'
import { Button } from '../src'

describe('ButtonComponent', () => {
  it('renders the assigned label', () => {
    const label = 'Click me'
    const wrapper = shallowMount(Button, {
      props: { label },
    })

    expect(wrapper.find('button').text()).toBe(label)
  })

  it('renders default slot content over label prop', () => {
    const wrapper = shallowMount(Button, {
      props: { label: 'Fallback' },
      slots: { default: 'Start Game' },
    })

    expect(wrapper.find('button').text()).toBe('Start Game')
  })

  it('emits the click event', async () => {
    const wrapper = shallowMount(Button, {
      props: { label: 'Play' },
    })

    await wrapper.find('button').trigger('click')

    expect(wrapper.emitted('click')).toBeTruthy()
  })

  it('does not emit click when disabled or loading', async () => {
    const wrapper = shallowMount(Button, {
      props: { label: 'Play', disabled: true },
    })

    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()

    await wrapper.setProps({ disabled: false, loading: true })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })
})
