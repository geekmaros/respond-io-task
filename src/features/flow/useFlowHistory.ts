import { computed, ref } from 'vue'
import type { FlowApiNode } from '@/types/flow.types'

const cloneNode = (node: FlowApiNode): FlowApiNode => JSON.parse(JSON.stringify(node))

type DeleteAction = {
  type: 'delete'
  node: FlowApiNode
  index: number
}

type UpdateAction = {
  type: 'update'
  before: FlowApiNode
  after: FlowApiNode
}

export type FlowHistoryAction = DeleteAction | UpdateAction

export const useFlowHistory = () => {
  const undoStack = ref<FlowHistoryAction[]>([])
  const redoStack = ref<FlowHistoryAction[]>([])

  const recordDeleteAction = (node: FlowApiNode, index: number) => {
    undoStack.value.push({
      type: 'delete',
      node: cloneNode(node),
      index,
    })
    redoStack.value = []
  }

  const recordUpdateAction = (before: FlowApiNode, after: FlowApiNode) => {
    undoStack.value.push({
      type: 'update',
      before: cloneNode(before),
      after: cloneNode(after),
    })
    redoStack.value = []
  }

  const popUndoAction = () => undoStack.value.pop() ?? null
  const popRedoAction = () => redoStack.value.pop() ?? null

  const pushUndoAction = (action: FlowHistoryAction) => {
    undoStack.value.push(action)
  }

  const pushRedoAction = (action: FlowHistoryAction) => {
    redoStack.value.push(action)
  }

  const clearHistory = () => {
    undoStack.value = []
    redoStack.value = []
  }

  return {
    canUndo: computed(() => undoStack.value.length > 0),
    canRedo: computed(() => redoStack.value.length > 0),
    recordDeleteAction,
    recordUpdateAction,
    popUndoAction,
    popRedoAction,
    pushUndoAction,
    pushRedoAction,
    clearHistory,
  }
}
