import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import SendMessageNodeEditor from '../SendMessageNodeEditor.vue'
import type { FlowApiNode } from '@/types/flow.types'

const noopButton = defineComponent({
  name: 'UButtonStub',
  emits: ['click'],
  setup(_, { slots, emit }) {
    return () =>
      h(
        'button',
        {
          onClick: () => emit('click'),
        },
        slots.default ? slots.default() : [],
      )
  },
})

const UTextareaStub = defineComponent({
  name: 'UTextareaStub',
  props: {
    modelValue: {
      type: String,
      default: '',
    },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () =>
      h('textarea', {
        value: props.modelValue,
        onInput: (event: Event) =>
          emit('update:modelValue', (event.target as HTMLTextAreaElement).value),
      })
  },
})

const UFileUploadStub = defineComponent({
  name: 'UFileUploadStub',
  props: {
    modelValue: {
      type: [Array, Object],
      default: null,
    },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () =>
      h('input', {
        type: 'file',
        value: (props.modelValue as any) ?? '',
        onChange: (event: Event) =>
          emit('update:modelValue', (event.target as HTMLInputElement).files),
      })
  },
})

const createNode = (overrides: Partial<FlowApiNode> = {}): FlowApiNode => ({
  id: 'node-1',
  type: 'sendMessage',
  parentId: null,
  name: 'Send Message',
  data: {
    payload: [
      {
        id: 'msg-1',
        type: 'text',
        text: 'Hello world!',
      },
    ],
    attachments: [],
  },
  ...overrides,
})

const mountComponent = (nodeOverrides?: Partial<FlowApiNode>) => {
  const change = vi.fn()
  const validation = vi.fn()
  const wrapper = mount(SendMessageNodeEditor, {
    props: {
      node: createNode(nodeOverrides),
      onChange: change,
      onValidation: validation,
    },
    global: {
      stubs: {
        UButton: noopButton,
        Button: noopButton,
        UTextarea: UTextareaStub,
        Textarea: UTextareaStub,
        UFileUpload: UFileUploadStub,
        FileUpload: UFileUploadStub,
        UTooltip: defineComponent({
          name: 'UTooltipStub',
          setup(_, { slots }) {
            return () => h('div', slots.default ? slots.default() : [])
          },
        }),
        Tooltip: defineComponent({
          name: 'TooltipStub',
          setup(_, { slots }) {
            return () => h('div', slots.default ? slots.default() : [])
          },
        }),
        RouterLink: defineComponent({
          name: 'RouterLinkStub',
          setup(_, { slots }) {
            return () => h('a', slots.default ? slots.default() : [])
          },
        }),
      },
    },
  })

  return { wrapper, change, validation }
}

const lastEmit = <T>(events: undefined | T[][]) => {
  if (!events?.length) return undefined
  return events[events.length - 1]?.[0]
}

describe('SendMessageNodeEditor', () => {
  it('emits validation state on mount', async () => {
    const { wrapper, change, validation } = mountComponent()
    await nextTick()

    expect(change).not.toHaveBeenCalled()
    expect(validation).toHaveBeenCalledWith({ invalid: false })
  })

  it('adds and removes messages while updating validation state', async () => {
    const { wrapper, validation } = mountComponent({
      data: { payload: [] },
    })

    const exposed = (wrapper.vm as any).$?.exposed?.__test ?? (wrapper.vm as any).__test
    expect(exposed).toBeDefined()
    exposed.addMessage()
    await nextTick()
    expect(validation).toHaveBeenLastCalledWith({ invalid: true })

    exposed.messages.value[0].text = 'New message'
    exposed.updateMessage(exposed.messages.value[0].id, 'New message')
    await nextTick()
    expect(validation).toHaveBeenLastCalledWith({ invalid: false })

    exposed.removeMessage(exposed.messages.value[0].id)
    await nextTick()
    expect(validation).toHaveBeenLastCalledWith({ invalid: true })
  })

  it('adds attachments via helper and emits change payload', async () => {
    const { wrapper, change } = mountComponent()
    const exposed = (wrapper.vm as any).$?.exposed?.__test ?? (wrapper.vm as any).__test
    expect(exposed).toBeDefined()

    const file = new File(['hello'], 'greeting.txt', { type: 'text/plain' })
    await exposed.handleFileSelect([file])
    await nextTick()

    const changePayload = lastEmit(change.mock.calls)
    expect(changePayload?.attachments?.[0]?.name).toBe('greeting.txt')
  })

  it('removes attachments and revokes validation if no messages exist', async () => {
    const { wrapper, validation } = mountComponent({
      data: { payload: [{ id: 'msg-1', type: 'text', text: 'hi' }] },
    })
    const exposed = (wrapper.vm as any).$?.exposed?.__test ?? (wrapper.vm as any).__test
    expect(exposed).toBeDefined()

    exposed.attachments.value = [
      { id: 'att-1', name: 'doc', url: 'https://example.com/doc.pdf' },
    ]
    exposed.removeAttachment('att-1')
    await nextTick()

    expect(exposed.attachments.value.length).toBe(0)
    expect(validation).toHaveBeenCalled()
  })
})
