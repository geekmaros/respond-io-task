import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import FlowCanvas from '../FlowCanvas.vue'

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
  useRoute: () => ({
    path: '/',
    fullPath: '/',
    query: {},
    hash: '',
    params: {},
    matched: [],
    redirectedFrom: undefined,
    name: undefined,
    meta: {},
  }),
}))

vi.mock('@/features/flow/useLayout', () => ({
  useLayout: () => ({
    layout: vi.fn((nodes) => nodes),
  }),
}))

vi.mock('@vue-flow/core', () => {
  return {
    VueFlow: defineComponent({
      name: 'VueFlowStub',
      setup(_, { slots }) {
        return () => h('div', slots.default ? slots.default() : [])
      },
    }),
    Panel: defineComponent({
      name: 'PanelStub',
      setup(_, { slots }) {
        return () =>
          h(
            'div',
            { class: 'panel-stub' },
            slots.default ? slots.default() : [],
          )
      },
    }),
    useVueFlow: () => ({
      fitView: vi.fn(),
    }),
  }
})

vi.mock('@vue-flow/background', () => ({
  Background: defineComponent({
    name: 'BackgroundStub',
    render() {
      return h('div')
    },
  }),
}))

vi.mock('@vue-flow/controls', () => ({
  Controls: defineComponent({
    name: 'ControlsStub',
    render() {
      return h('div')
    },
  }),
}))

vi.mock('@vue-flow/minimap', () => ({
  MiniMap: defineComponent({
    name: 'MiniMapStub',
    render() {
      return h('div')
    },
  }),
}))

const UButtonStub = defineComponent({
  name: 'UButtonStub',
  inheritAttrs: false,
  props: {
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['click'],
  setup(props, { slots, emit, attrs }) {
    return () =>
      h(
        'button',
        {
          ...attrs,
          disabled: props.disabled,
          onClick: (event: MouseEvent) => emit('click', event),
        },
        slots.default ? slots.default() : [],
      )
  },
})

beforeEach(() => {
  setActivePinia(createPinia())
})

const mountComponent = (props?: Record<string, unknown>) => {
  return mount(FlowCanvas, {
    props: {
      nodes: [],
      edges: [],
      ...props,
    },
    global: {
      stubs: {
        BaseNode: defineComponent({ name: 'BaseNodeStub', template: '<div />' }),
        UButton: UButtonStub,
        MiniMap: true,
        Background: true,
        Controls: true,
      },
    },
  })
}

describe('FlowCanvas toolbar history controls', () => {
  it('disables undo/redo buttons when history flags are false', () => {
    const wrapper = mountComponent({
      canUndo: false,
      canRedo: false,
      historyBusy: false,
    })

    const undoButton = wrapper.get('[data-testid="undo-btn"]')
    const redoButton = wrapper.get('[data-testid="redo-btn"]')

    expect((undoButton.element as HTMLButtonElement).disabled).toBe(true)
    expect((redoButton.element as HTMLButtonElement).disabled).toBe(true)
  })

  it('enables undo/redo buttons when allowed', () => {
    const wrapper = mountComponent({
      canUndo: true,
      canRedo: true,
      historyBusy: false,
    })

    const undoButton = wrapper.get('[data-testid="undo-btn"]')
    const redoButton = wrapper.get('[data-testid="redo-btn"]')

    expect((undoButton.element as HTMLButtonElement).disabled).toBe(false)
    expect((redoButton.element as HTMLButtonElement).disabled).toBe(false)
  })

  it('disables buttons when history mutation is in progress', () => {
    const wrapper = mountComponent({
      canUndo: true,
      canRedo: true,
      historyBusy: true,
    })

    expect((wrapper.get('[data-testid="undo-btn"]').element as HTMLButtonElement).disabled).toBe(
      true,
    )
    expect((wrapper.get('[data-testid="redo-btn"]').element as HTMLButtonElement).disabled).toBe(
      true,
    )
  })

  it('emits undo and redo events when the buttons are clicked', async () => {
    const wrapper = mountComponent({
      canUndo: true,
      canRedo: true,
      historyBusy: false,
    })

    await wrapper.get('[data-testid="undo-btn"]').trigger('click')
    await wrapper.get('[data-testid="redo-btn"]').trigger('click')

    expect(wrapper.emitted('undo')).toBeTruthy()
    expect(wrapper.emitted('redo')).toBeTruthy()
  })
})
