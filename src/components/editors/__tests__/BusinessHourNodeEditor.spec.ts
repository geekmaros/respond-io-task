import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import BusinessHourNodeEditor from '../BusinessHourNodeEditor.vue'
import type { FlowApiNode } from '@/types/flow.types'

const UInputStub = defineComponent({
  name: 'UInputStub',
  props: {
    modelValue: {
      type: String,
      default: '',
    },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () =>
      h('input', {
        value: props.modelValue,
        onInput: (event: Event) =>
          emit('update:modelValue', (event.target as HTMLInputElement).value),
      })
  },
})

const USelectStub = defineComponent({
  name: 'USelectStub',
  props: {
    modelValue: {
      type: String,
      default: '',
    },
    items: {
      type: Array,
      default: () => [],
    },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () =>
      h(
        'select',
        {
          value: props.modelValue,
          onChange: (event: Event) =>
            emit('update:modelValue', (event.target as HTMLSelectElement).value),
        },
        (props.items as string[]).map((item) => h('option', { value: item }, item)),
      )
  },
})

const createNode = (overrides: Partial<FlowApiNode> = {}): FlowApiNode => ({
  id: 'node-1',
  type: 'dateTime',
  parentId: null,
  name: 'Business Hours',
  data: {
    timezone: 'UTC',
    schedule: [
      { day: 'Mon', start: '09:00', end: '17:00' },
      { day: 'Tue', start: '09:00', end: '17:00' },
    ],
  },
  ...overrides,
})

const mountComponent = (nodeOverrides?: Partial<FlowApiNode>) => {
  const node = createNode(nodeOverrides)
  return mount(BusinessHourNodeEditor, {
    props: { node },
    global: {
      components: {
        UInput: UInputStub,
        USelect: USelectStub,
      },
    },
  })
}

const lastEmittedPayload = <T>(events: undefined | T[][]) => {
  if (!events?.length) return undefined
  return events[events.length - 1]?.[0]
}

describe('BusinessHourNodeEditor', () => {
  it('emits initial change and validation state on mount', () => {
    const wrapper = mountComponent()
    const changePayload = lastEmittedPayload(wrapper.emitted('change'))
    const validationPayload = lastEmittedPayload(wrapper.emitted('validation'))

    expect(changePayload).toMatchObject({
      timezone: 'UTC',
    })
    expect(validationPayload).toEqual({ invalid: false })
  })

  it('flags validation error when start time is after end time', async () => {
    const wrapper = mountComponent()

    const testApi = (wrapper.vm as any).__test
    testApi.businessHours.value.schedule[0].start = '18:00'
    await nextTick()

    const validationPayload = lastEmittedPayload(wrapper.emitted('validation'))
    expect(validationPayload).toEqual({ invalid: true })
    expect(wrapper.text()).toContain('Start time must be before end time')
  })

  it('updates timezone through select interactions', async () => {
    const wrapper = mountComponent()
    const testApi = (wrapper.vm as any).__test
    testApi.businessHours.value.timezone = 'Asia/Singapore'
    await nextTick()

    const changePayload = lastEmittedPayload(wrapper.emitted('change'))
    expect(changePayload).toMatchObject({
      timezone: 'Asia/Singapore',
    })
    const validationPayload = lastEmittedPayload(wrapper.emitted('validation'))
    expect(validationPayload).toEqual({ invalid: false })
  })
})
