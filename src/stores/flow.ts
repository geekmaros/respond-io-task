import { defineStore } from 'pinia'

interface FlowState {
  activeNodeId: string | null
  nodeSlideOverOpen: boolean
}

export const useFlowStore = defineStore('flow', {
  state: (): FlowState => ({
    activeNodeId: null,
    nodeSlideOverOpen: false,
  }),
  actions: {
    openNode(nodeId: string) {
      this.activeNodeId = nodeId
    },
    closeNode() {
      this.activeNodeId = null
    },
    toggleNodeSlideOverOpen(value?: boolean) {
      this.nodeSlideOverOpen = typeof value === 'boolean' ? value : !this.nodeSlideOverOpen
    },
  },
})
