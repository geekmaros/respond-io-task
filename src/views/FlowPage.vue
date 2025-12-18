<script setup lang="ts">
import FlowCanvas from '@/components/canvas/FlowCanvas.vue'
import {
  useFlowQuery,
  useUpdateNodeMutation,
  useDeleteNodeMutation,
} from '@/composables/useFlowQuery.ts'
import { toast } from 'vue-sonner'
import { type Component, computed, watch, ref } from 'vue'
import { mapToVueFlow } from '@/features/flow/flow.mapper.ts'
import { useFlowStore } from '@/stores/flow.ts'
import { useRouter } from 'vue-router'
import { type EdgeRole, TONE_COLORS } from '@/features/flow/edgeSemantics.ts'
import { NODE_CONFIG } from '@/features/flow/nodeConfig.ts'
import SendMessageNodeEditor from '@/components/editors/SendMessageNodeEditor.vue'
import AddCommentNodeEditor from '@/components/editors/AddCommentNodeEditor.vue'
import BusinessHourNodeEditor from '@/components/editors/BusinessHourNodeEditor.vue'
import type { FlowApiNode } from '@/types/flow.types.ts'

const props = defineProps<{
  nodeId?: string
}>()
const { data: flowData, isPending } = useFlowQuery()
const { mutateAsync: updateNode, isPending: isUpdatePending } = useUpdateNodeMutation()
const { mutateAsync: deleteNode, isPending: isDeletePending } = useDeleteNodeMutation()

const flowStore = useFlowStore()
const router = useRouter()

if (isPending.value) {
  console.log('Loading flow data...')
} else {
  console.log(flowData.value)
}

const flow = computed(() => {
  if (!flowData.value) {
    return {
      nodes: [],
      edges: [],
    }
  }

  return mapToVueFlow(flowData.value)
})

const activeNode = computed(() => {
  if (!flowStore.activeNodeId || !flow.value.nodes) return null
  return flow.value.nodes.find((node) => String(node.id) === flowStore.activeNodeId) ?? null
})

const activeNodeConfig = computed(() => {
  if (!activeNode.value) return null
  const nodeType = activeNode.value.data?.nodeType
  return nodeType ? (NODE_CONFIG[nodeType] ?? null) : null
})

const activeNodeToneColor = computed(() => {
  const tone = activeNode.value?.data?.tone as EdgeRole | undefined
  return tone ? TONE_COLORS[tone] : undefined
})

const selectedRawNode = computed(() => {
  if (!flowStore.activeNodeId || !flowData.value) return null
  return flowData.value.find((node) => String(node.id) === flowStore.activeNodeId) ?? null
})

const pendingNodeChanges = ref<Partial<FlowApiNode['data']> | null>(null)

// we watch for changes int he URL parameter `nodeId` to open the slide over
watch(
  () => props.nodeId,
  (newId) => {
    if (newId) {
      flowStore.openNode(newId)
      flowStore.toggleNodeSlideOverOpen(true)
      pendingNodeChanges.value = null
    } else {
      flowStore.closeNode()
      flowStore.toggleNodeSlideOverOpen(false)
      pendingNodeChanges.value = null
    }
  },
  { immediate: true },
)

const nodeComponentMap: Record<string, Component | undefined> = {
  sendMessage: SendMessageNodeEditor,
  addComment: AddCommentNodeEditor,
  dateTime: BusinessHourNodeEditor,
}

const nodeValidationState = ref<Record<string, boolean>>({})

const handleDeleteNode = async () => {
  if (!selectedRawNode.value) return
  try {
    await deleteNode(String(selectedRawNode.value.id))
    toast.success('Node deleted')
    pendingNodeChanges.value = null
    handleCloseSlideOver(false)
  } catch (error) {
    console.error(error)
    toast.error('Failed to delete node')
  }
}

const handleSaveNode = async () => {
  if (!selectedRawNode.value) {
    handleCloseSlideOver(false)
    return
  }

  if (!pendingNodeChanges.value || nodeValidationState.value[selectedRawNode.value.id]) {
    handleCloseSlideOver(false)
    return
  }

  const nextData = {
    ...(selectedRawNode.value.data ?? {}),
    ...pendingNodeChanges.value,
  }

  try {
    await updateNode({
      id: String(selectedRawNode.value.id),
      data: {
        data: nextData,
      },
    })
    toast.success('Node updated')
    pendingNodeChanges.value = null
    handleCloseSlideOver(false)
  } catch (error) {
    console.error(error)
    toast.error('Failed to update node')
  }
}

const applyNodeChange = (partialData: Partial<FlowApiNode['data']>) => {
  pendingNodeChanges.value = {
    ...(pendingNodeChanges.value ?? {}),
    ...partialData,
  }
}

const handleCloseSlideOver = (value: boolean) => {
  flowStore.toggleNodeSlideOverOpen(value)

  if (!value) {
    flowStore.closeNode()
    pendingNodeChanges.value = null
    router.push({ name: 'flow' })
  }
}
</script>

<template>
  <section class="h-screen w-full overflow-scroll">
    <FlowCanvas :nodes="flow.nodes" :edges="flow.edges" />

    <UButton v-if="isPending">Looading</UButton>
    <UButton v-else>DONE</UButton>

    {{ flowData }}

    <USlideover
      title="Node Details"
      description="Modify Node  Details here"
      v-model:open="flowStore.nodeSlideOverOpen"
      @update:open="handleCloseSlideOver"
    >
      <template #header>
        <UIcon
          :name="activeNodeConfig?.icon"
          class="size-5"
          :style="{ color: activeNodeToneColor }"
        ></UIcon>
        <h2 class="text-lg font-bold text-slate-800">
          {{ activeNode ? activeNode.data.label : 'No Node Selected' }}
        </h2>
      </template>

      <template #body>
        <component
          v-if="selectedRawNode && nodeComponentMap[selectedRawNode.type]"
          :is="nodeComponentMap[selectedRawNode.type]"
          :node="selectedRawNode"
          @change="applyNodeChange"
          @validation="(state) => (nodeValidationState[selectedRawNode.id] = state.invalid)"
        />
        <p v-else class="text-sm text-slate-500">This node has no editable settings.</p>
      </template>

      <template #footer>
        <div class="flex items-center justify-between w-full">
          <UButton
            color="error"
            variant="outline"
            icon="lucide:trash-2"
            @click="handleDeleteNode"
            :disabled="isDeletePending"
          >
            Delete Node
          </UButton>
          <div class="ml-auto flex gap-3">
            <UButton
              color="warning"
              @click="handleCloseSlideOver(false)"
              :disabled="isDeletePending"
            >
              Cancel
            </UButton>
            <UButton
              color="primary"
              @click="handleSaveNode"
              :disabled="isUpdatePending || nodeValidationState[selectedRawNode?.id ?? '']"
            >
              Update
            </UButton>
          </div>
        </div>
      </template>
    </USlideover>
  </section>
</template>

<style scoped></style>
