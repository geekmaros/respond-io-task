<script setup lang="ts">
import { Handle, Position } from '@vue-flow/core'
import { NODE_TYPES } from '@/features/flow/nodeTypes.ts'
import NodeCard from '@/components/nodes/NodeCard.vue'
import { NODE_CONFIG } from '@/features/flow/nodeConfig.ts'
import { humanizeCamelCase } from '@/utils/string.ts'

const props = defineProps<{
  data: {
    nodeType: string
    raw: any
    label?: string
    tone?: string
  }
}>()

const type = props.data.nodeType
const config = NODE_CONFIG[type]
const raw = props.data.raw
const label = props.data.label
const tone = props?.data?.tone
const connectorType = raw?.data?.connectorType

const hasTarget = type !== 'trigger'
const hasSource = type !== 'businessHours' && type !== 'addComment'

const isTriggerNode = type === NODE_TYPES.TRIGGER
const isSendMessageNode = type === NODE_TYPES.SEND_MESSAGE
const isBusinessHoursNode = type === NODE_TYPES.DATE_TIME
const isAddCommentNode = type === NODE_TYPES.ADD_COMMENT
const isDateTimeConnectorNode = type === NODE_TYPES.CONNECTOR
</script>

<template>
  <div class="base-node">
    <!-- Incoming -->
    <Handle v-if="hasTarget" type="target" :position="Position.Top" />

    <!-- Our other node -->
    <div class="content space-y-1">
      <NodeCard v-if="!isDateTimeConnectorNode" :tone="tone" :title="label" :icon="config?.icon">
        <template v-if="isTriggerNode">
          {{ humanizeCamelCase(raw.data?.type) }}
        </template>

        <template v-else-if="isSendMessageNode">
          {{ raw?.data?.payload?.[0]?.text ?? 'Message' }}
        </template>

        <template v-else-if="isBusinessHoursNode"> Check working time </template>

        <template v-else-if="isAddCommentNode">
          {{ raw?.data?.comment }}
        </template>
      </NodeCard>

      <!-- Success / Failure connector -->
      <template v-else-if="isDateTimeConnectorNode">
        <span
          class="inline-block rounded-full px-2 py-1 text-xs text-blue-500 font-semibold bg-blue-200"
        >
          {{ label }}
        </span>
      </template>
    </div>

    <!-- Outgoing -->
    <Handle v-if="hasSource" type="source" :position="Position.Bottom" />
  </div>
</template>
