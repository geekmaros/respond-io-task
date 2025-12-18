<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { Panel, VueFlow, useVueFlow } from '@vue-flow/core'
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
import { useLayout } from '@/features/flow/useLayout'

const props = withDefaults(
  defineProps<{
    nodes: Node[]
    edges: Edge[]
    canUndo?: boolean
    canRedo?: boolean
    historyBusy?: boolean
  }>(),
  {
    canUndo: false,
    canRedo: false,
    historyBusy: false,
  },
)

const emit = defineEmits<{
  (e: 'triggerCreateNodeModal'): void
  (e: 'undo'): void
  (e: 'redo'): void
}>()

const flowStore = useFlowStore()
const router = useRouter()
const { fitView } = useVueFlow()
const { layout } = useLayout()

const localNodes = ref<Node[]>([])
const localEdges = ref<Edge[]>([])

watch(
  () => props.nodes,
  (nodes) => {
    const prevById = new Map(localNodes.value.map((n) => [n.id, n]))

    localNodes.value = nodes.map((n) => {
      const prev = prevById.get(n.id)

      return {
        ...n,
        position: prev?.position ?? n.position, // ✅ keep layout
      }
    })
  },
  { immediate: true },
)

watch(
  () => props.edges,
  (edges) => {
    localEdges.value = edges.map((e) => ({ ...e }))
  },
  { immediate: true },
)

// ✅ layout handler
const layoutGraph = async (direction: 'TB' | 'LR') => {
  localNodes.value = layout(localNodes.value, localEdges.value, direction)

  await nextTick()
  await fitView()
}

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
    <VueFlow
      :nodes="localNodes"
      :edges="localEdges"
      fit-view
      @node-click="handleNodeClick"
      @nodes-initialized="layoutGraph('TB')"
    >
      <Background pattern-color="#aaa" :gap="8" />
      <Controls />
      <MiniMap />
      <Panel class="flex flex-wrap gap-2" position="top-right">
        <div class="flex gap-2">
          <UButton
            color="info"
            icon="ic:baseline-vertical-align-bottom"
            size="xs"
            @click="layoutGraph('TB')"
            >Vertical</UButton
          >
          <UButton
            color="info"
            icon="mdi:format-horizontal-align-right"
            size="xs"
            @click="layoutGraph('LR')"
            >Horizontal</UButton
          >
        </div>

        <div class="flex gap-2">
          <UButton
            color="primary"
            icon="ic:round-undo"
            size="xs"
            variant="soft"
            :disabled="props.historyBusy || !props.canUndo"
            data-testid="undo-btn"
            @click="emit('undo')"
            >Undo</UButton
          >
          <UButton
            color="primary"
            icon="ic:round-redo"
            size="xs"
            variant="soft"
            :disabled="props.historyBusy || !props.canRedo"
            data-testid="redo-btn"
            @click="emit('redo')"
            >Redo</UButton
          >
        </div>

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
