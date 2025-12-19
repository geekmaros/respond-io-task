import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useFlowStore } from '../flow'

describe('flow store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('opens and closes nodes', () => {
    const store = useFlowStore()
    store.openNode('node-1')
    expect(store.activeNodeId).toBe('node-1')

    store.closeNode()
    expect(store.activeNodeId).toBeNull()
  })

  it('toggles slide over state', () => {
    const store = useFlowStore()
    expect(store.nodeSlideOverOpen).toBe(false)

    store.toggleNodeSlideOverOpen()
    expect(store.nodeSlideOverOpen).toBe(true)

    store.toggleNodeSlideOverOpen(false)
    expect(store.nodeSlideOverOpen).toBe(false)
  })
})
