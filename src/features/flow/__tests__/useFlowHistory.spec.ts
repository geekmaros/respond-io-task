import { describe, it, expect, beforeEach } from 'vitest'
import { useFlowHistory } from '../useFlowHistory'
import type { FlowApiNode } from '@/types/flow.types'

const makeNode = (overrides: Partial<FlowApiNode> = {}): FlowApiNode => ({
  id: 'node-1',
  type: 'sendMessage',
  parentId: null,
  name: 'Test Node',
  data: { text: 'hello' },
  ...overrides,
})

describe('useFlowHistory', () => {
  let history: ReturnType<typeof useFlowHistory>

  beforeEach(() => {
    history = useFlowHistory()
  })

  it('records delete actions and exposes undo state', () => {
    expect(history.canUndo.value).toBe(false)
    history.recordDeleteAction(makeNode(), 0)

    expect(history.canUndo.value).toBe(true)
    expect(history.canRedo.value).toBe(false)

    const action = history.popUndoAction()
    expect(action?.type).toBe('delete')
    expect(action && 'index' in action ? action.index : undefined).toBe(0)
    expect(action && 'node' in action ? action.node.id : undefined).toBe('node-1')

    history.pushRedoAction(action!)
    expect(history.canRedo.value).toBe(true)
  })

  it('records update actions with cloned snapshots', () => {
    const before = makeNode({ name: 'before', data: { text: 'a' } })
    const after = makeNode({ name: 'after', data: { text: 'b' } })

    history.recordUpdateAction(before, after)
    const action = history.popUndoAction()

    expect(action?.type).toBe('update')
    if (action?.type === 'update') {
      expect(action.before.name).toBe('before')
      expect(action.after.name).toBe('after')
    }

    before.name = 'mutated'
    after.name = 'mutated'
    expect(action?.type === 'update' ? action.before.name : undefined).toBe('before')
    expect(action?.type === 'update' ? action.after.name : undefined).toBe('after')
  })

  it('clears history stacks', () => {
    history.recordDeleteAction(makeNode({ id: '1' }), 0)
    history.recordDeleteAction(makeNode({ id: '2' }), 1)
    history.clearHistory()

    expect(history.canUndo.value).toBe(false)
    expect(history.popUndoAction()).toBeNull()
  })
})
