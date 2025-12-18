<script setup lang="ts">
import { Panel, VueFlow } from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'

import { MiniMap } from '@vue-flow/minimap'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/controls/dist/style.css'
import type { Node, Edge, NodeMouseEvent } from '@vue-flow/core'
import BaseNode from '@/components/nodes/BaseNode.vue'
import { useFlowStore } from '@/stores/flow.ts'
import { useRouter } from 'vue-router'
import { NODE_TYPES } from '@/features/flow/nodeTypes.ts'

defineProps<{
  nodes: Node[]
  edges: Edge[]
}>()

const emit = defineEmits<{
  (e: 'triggerCreateNodeModal'): void
}>()

const flowStore = useFlowStore()
const router = useRouter()

const handleNodeClick = ({ node }: NodeMouseEvent) => {
  if (node.data?.nodeType === NODE_TYPES.CONNECTOR || node.data?.nodeType === NODE_TYPES.TRIGGER)
    return

  const id = String(node.id)
  flowStore.openNode(id)
  flowStore.toggleNodeSlideOverOpen(true)
  router.push({ name: 'flow-node', params: { nodeId: id } })
}
</script>

<template>
  <div class="h-[90vh] w-full">
    <VueFlow :nodes="nodes" :edges="edges" fit-view @node-click="handleNodeClick">
      <Background pattern-color="#aaa" :gap="8" />
      <Controls />
      <MiniMap />
      <Panel position="top-right">
        <UButton
          @click="
            () => {
              emit('triggerCreateNodeModal')
            }
          "
          >Create Node</UButton
        >
      </Panel>

      <template #node-base="baseNodeProps">
        <BaseNode v-bind="baseNodeProps" :data="baseNodeProps.data" />
      </template>
    </VueFlow>
  </div>
</template>

<style>
/* import the necessary styles for Vue Flow to work */
@import '@vue-flow/core/dist/style.css';

/* import the default theme, this is optional but generally recommended */
@import '@vue-flow/core/dist/theme-default.css';
</style>
