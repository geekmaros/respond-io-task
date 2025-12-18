<script setup lang="ts">
import { computed } from 'vue'
import { Handle, Position } from '@vue-flow/core'
import { NODE_TYPES } from '@/features/flow/nodeTypes.ts'
import NodeCard from '@/components/nodes/NodeCard.vue'
import { NODE_CONFIG } from '@/features/flow/nodeConfig.ts'
import { humanizeCamelCase, truncate } from '@/utils/string.ts'

const props = defineProps<{
  data: {
    nodeType: string
    raw: any
    label?: string
    tone?: string
  }
}>()

const type = computed(() => props.data.nodeType)
const config = computed(() => NODE_CONFIG[type.value])
const raw = computed(() => props.data.raw ?? {})
const label = computed(() => props.data.label)
const tone = computed(() => props.data.tone)
const description = computed(() => raw.value?.data?.description)

const hasTarget = computed(() => type.value !== NODE_TYPES.TRIGGER)
const hasSource = computed(
  () => type.value !== NODE_TYPES.DATE_TIME && type.value !== NODE_TYPES.ADD_COMMENT,
)

const isTriggerNode = computed(() => type.value === NODE_TYPES.TRIGGER)
const isSendMessageNode = computed(() => type.value === NODE_TYPES.SEND_MESSAGE)
const isBusinessHoursNode = computed(() => type.value === NODE_TYPES.DATE_TIME)
const isAddCommentNode = computed(() => type.value === NODE_TYPES.ADD_COMMENT)
const isDateTimeConnectorNode = computed(() => type.value === NODE_TYPES.CONNECTOR)
</script>

<template>
  <div class="base-node">
    <!-- Incoming -->
    <Handle v-if="hasTarget" type="target" :position="Position.Top" />

    <!-- Our other node -->
    <div class="content space-y-1">
      <NodeCard v-if="!isDateTimeConnectorNode" :tone="tone" :title="label" :icon="config?.icon">
        <template v-if="isTriggerNode">
          {{ truncate(humanizeCamelCase(raw.data?.type)) }}
        </template>

        <template v-else-if="isSendMessageNode">
          <div>
            <span class="block"> message:</span>
            <span class="italic"> {{ truncate(raw?.data?.payload?.[0]?.text ?? 'Message') }}</span>
          </div>
        </template>

        <template v-else-if="isBusinessHoursNode">
          {{ truncate(`Business Hours: ${raw?.data?.timezone}`) }}
        </template>

        <template v-else-if="isAddCommentNode">
          {{ truncate(raw?.data?.comment) }}
        </template>
      </NodeCard>

      <!-- Successss / Failure connector -->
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
