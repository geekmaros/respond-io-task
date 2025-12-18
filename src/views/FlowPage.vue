<script setup lang="ts">
import FlowCanvas from '@/components/canvas/FlowCanvas.vue'
import {
  useFlowQuery,
  useUpdateNodeMutation,
  useDeleteNodeMutation,
  useCreateNodeMutation,
} from '@/composables/useFlowQuery.ts'
import { toast } from 'vue-sonner'
import { type Component, computed, watch, ref } from 'vue'
import { mapToVueFlow } from '@/features/flow/flow.mapper.ts'
import { useFlowStore } from '@/stores/flow.ts'
import { useRouter } from 'vue-router'
import { type EdgeRole, TONE_COLORS } from '@/features/flow/edgeSemantics.ts'
import { NODE_CONFIG } from '@/features/flow/nodeConfig.ts'
import { NODE_TYPES } from '@/features/flow/nodeTypes.ts'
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
const { mutateAsync: createNode, isPending: isCreatePending } = useCreateNodeMutation()

const flowStore = useFlowStore()
const router = useRouter()

const flow = computed(() => {
  if (!flowData.value) {
    return {
      nodes: [],
      edges: [],
    }
  }

  return mapToVueFlow(flowData.value)
})
const metaForm = ref({
  title: '',
  description: '',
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

watch(
  selectedRawNode,
  (node) => {
    if (!node) return
    metaForm.value = {
      title: node.name ?? '',
      description: node.data?.description ?? '',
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
const isCreateModalOpen = ref(false)
const createForm = ref({
  title: '',
  description: '',
  type: NODE_TYPES.SEND_MESSAGE,
})
const showDeleteConfirm = ref(false)

const typeOptions = [
  { label: 'Send Message', value: NODE_TYPES.SEND_MESSAGE },
  { label: 'Add Comment', value: NODE_TYPES.ADD_COMMENT },
  { label: 'Business Hours', value: NODE_TYPES.DATE_TIME },
]

const handleValidationState = (nodeId: string | undefined, state: { invalid: boolean }) => {
  if (!nodeId) return
  nodeValidationState.value = {
    ...nodeValidationState.value,
    [nodeId]: state.invalid,
  }
}

const handleDeleteNode = () => {
  if (!selectedRawNode.value) return
  showDeleteConfirm.value = true
}

const handleConfirmDelete = async () => {
  if (!selectedRawNode.value) return
  try {
    await deleteNode(String(selectedRawNode.value.id))
    toast.success('Node deleted')
    pendingNodeChanges.value = null
    flowData.value = flowData.value?.filter((node) => node.id !== selectedRawNode.value?.id)
    handleCloseSlideOver(false)
  } catch (error) {
    console.error(error)
    toast.error('Failed to delete node')
  } finally {
    showDeleteConfirm.value = false
  }
}

// const handleSaveNode = async () => {
//   if (!selectedRawNode.value) {
//     handleCloseSlideOver(false)
//     return
//   }
//
//   if (!pendingNodeChanges.value || nodeValidationState.value[selectedRawNode.value.id]) {
//     handleCloseSlideOver(false)
//     return
//   }
//
//   const nextData = {
//     ...(selectedRawNode.value.data ?? {}),
//     ...pendingNodeChanges.value,
//   }
//
//   try {
//     await updateNode({
//       id: String(selectedRawNode.value.id),
//       data: {
//         data: nextData,
//       },
//     })
//     toast.success('Node updated')
//     pendingNodeChanges.value = null
//     handleCloseSlideOver(false)
//   } catch (error) {
//     console.error(error)
//     toast.error('Failed to update node')
//   }
// }

const handleSaveNode = async () => {
  if (!selectedRawNode.value) return

  if (nodeValidationState.value[selectedRawNode.value.id]) return

  try {
    await updateNode({
      id: String(selectedRawNode.value.id),
      data: {
        name: metaForm.value.title,
        data: {
          ...(selectedRawNode.value.data ?? {}),
          description: metaForm.value.description,
          ...(pendingNodeChanges.value ?? {}),
        },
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

const resetCreateForm = () => {
  createForm.value = {
    title: '',
    description: '',
    type: NODE_TYPES.SEND_MESSAGE,
  }
}

const buildNodeData = (): FlowApiNode['data'] => {
  if (createForm.value.type === NODE_TYPES.SEND_MESSAGE) {
    return {
      payload: [
        {
          type: 'text',
          text: createForm.value.description || 'New message content',
        },
      ],
    }
  }

  if (createForm.value.type === NODE_TYPES.ADD_COMMENT) {
    return {
      comment: createForm.value.description || 'New comment',
    }
  }

  return {
    timezone: 'UTC',
    schedule: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({
      day,
      start: '09:00',
      end: '17:00',
    })),
  }
}

const handleCreateNode = async () => {
  if (
    !createForm.value.title.trim() ||
    !createForm.value.description.trim() ||
    !createForm.value.type
  ) {
    toast.error('All fields are  required')
    return
  }

  const newNode: FlowApiNode = {
    id: Math.random().toString(36).slice(2, 8),
    name: createForm.value.title,
    type: createForm.value.type,
    parentId: null,
    data: buildNodeData(),
  }

  try {
    await createNode(newNode)
    flowData.value = [...(flowData.value ?? []), newNode]
    toast.success('Node created')
    isCreateModalOpen.value = false
    resetCreateForm()
  } catch (error) {
    console.error(error)
    toast.error('Failed to create node')
  }
}

const handleOpenCreateNode = () => {
  isCreateModalOpen.value = true
}
</script>

<template>
  <section class="h-screen w-full overflow-scroll">
    <FlowCanvas
      :nodes="flow.nodes"
      :edges="flow.edges"
      @triggerCreateNodeModal="handleOpenCreateNode"
    />

    <USlideover
      title="Node Details"
      description="Modify Node  Details here"
      v-model:open="flowStore.nodeSlideOverOpen"
      @update:open="handleCloseSlideOver"
    >
      <template #header>
        <div>
          <div class="flex items-center gap-2">
            <UIcon
              :name="activeNodeConfig?.icon"
              class="size-5"
              :style="{ color: activeNodeToneColor }"
            ></UIcon>
            <h2 class="text-lg font-bold text-slate-800">
              {{ activeNode ? activeNode.data.label : 'No Node Selected' }}
            </h2>
          </div>
          <span class="text-sm font-medium">{{
            activeNode ? activeNode.data.raw.data.description : ''
          }}</span>
        </div>
      </template>

      <template #body>
        <!--        Unifieed meta updater-->
        <div class="mb-6 space-y-4 border-b border-slate-200 pb-6">
          <div class="flex flex-col space-y-1">
            <label class="text-sm font-medium text-slate-700">Title</label>
            <UInput v-model="metaForm.title" placeholder="Node title" />
          </div>

          <div class="flex flex-col space-y-1">
            <label class="text-sm font-medium text-slate-700">Description</label>
            <UTextarea
              v-model="metaForm.description"
              :rows="2"
              placeholder="Optional description"
            />
          </div>
        </div>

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
            :loading="isDeletePending"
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
              :loading="isUpdatePending"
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

    <UModal
      v-model:open="showDeleteConfirm"
      title="Delete Node?"
      description="This action cannot be undone."
    >
      <template #body>
        <p class="text-sm text-slate-600">
          Are you sure you want to delete
          <strong>{{ selectedRawNode?.name ?? 'this node' }}</strong
          >?
        </p>
        <div class="flex justify-end gap-3 pt-6">
          <UButton variant="ghost" @click="showDeleteConfirm = false">Cancel</UButton>
          <UButton color="error" :loading="isDeletePending" @click="handleConfirmDelete">
            Delete
          </UButton>
        </div>
      </template>
    </UModal>

    <UModal
      title="Create Node"
      :overlay="false"
      description="add a title, description and select a type"
      v-model:open="isCreateModalOpen"
    >
      <template #body>
        <div class="space-y-4 p-4">
          <div class="flex flex-col space-y-1">
            <label class="text-sm font-medium text-slate-700" for="node-title">Title</label>
            <UInput id="node-title" v-model="createForm.title" placeholder="Enter title" />
          </div>

          <div class="flex flex-col space-y-1">
            <label class="text-sm font-medium text-slate-700" for="node-description"
              >Description</label
            >
            <UTextarea
              id="node-description"
              v-model="createForm.description"
              placeholder="Optional description or initial content"
              :rows="3"
            />
          </div>

          <div class="flex flex-col space-y-1">
            <label class="text-sm font-medium text-slate-700" for="node-type">Node Type</label>
            <USelect id="node-type" v-model="createForm.type" :items="typeOptions" />
          </div>

          <div class="flex justify-end gap-3 pt-4">
            <UButton
              color="warning"
              variant="ghost"
              @click="
                () => {
                  isCreateModalOpen = false
                  resetCreateForm()
                }
              "
            >
              Cancel
            </UButton>
            <UButton color="primary" :loading="isCreatePending" @click="handleCreateNode">
              Add Node
            </UButton>
          </div>
        </div>
      </template>
    </UModal>
  </section>
</template>

<style scoped></style>
