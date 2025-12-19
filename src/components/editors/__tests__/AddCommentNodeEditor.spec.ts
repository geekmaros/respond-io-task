import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import AddCommentNodeEditor from '../AddCommentNodeEditor.vue'
import type { FlowApiNode } from '@/types/flow.types'

const UButtonStub = defineComponent({
  name: 'UButtonStub',
  props: {
    disabled: Boolean,
  },
  emits: ['click'],
  setup(props, { slots, emit }) {
    return () =>
      h(
        'button',
        {
          disabled: props.disabled,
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

const createNode = (comment = 'Initial comment'): FlowApiNode => ({
  id: 'node-comment',
  type: 'addComment',
  parentId: null,
  data: { comment },
})

const mountComponent = (node?: FlowApiNode) => {
  const change = vi.fn()
  const validation = vi.fn()
  const wrapper = mount(AddCommentNodeEditor, {
    props: {
      node: node ?? createNode(),
      onChange: change,
      onValidation: validation,
    },
    global: {
      stubs: {
        UButton: UButtonStub,
        Button: UButtonStub,
        UTextarea: UTextareaStub,
        Textarea: UTextareaStub,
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

describe('AddCommentNodeEditor', () => {
  it('emits change + validation on mount', () => {
    const { change, validation } = mountComponent()
    expect(change).toHaveBeenCalledWith({ comment: 'Initial comment' })
    expect(validation).toHaveBeenCalledWith({ invalid: false })
  })

  it('validates on user input and shows error when empty', async () => {
    const { wrapper, validation } = mountComponent()

    const textarea = wrapper.find('textarea')
    expect(textarea.exists()).toBe(true)
    await textarea.setValue('')

    const errorText = wrapper.find('p')
    expect(errorText.text()).toContain('Comment is required')
    expect(validation).toHaveBeenLastCalledWith({ invalid: true })
  })

  it('clears comment when remove button is clicked', async () => {
    const { wrapper, change, validation } = mountComponent(createNode('foo'))
    const button = wrapper.find('button')
    expect(button.exists()).toBe(true)
    await button.trigger('click')
    await nextTick()

    expect(change).toHaveBeenLastCalledWith({ comment: '' })
    expect(validation).toHaveBeenLastCalledWith({ invalid: true })
  })
})
