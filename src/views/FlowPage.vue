<script setup lang="ts">
import FlowCanvas from '@/components/canvas/FlowCanvas.vue'
import { useFlowQuery, useCreateNodeMutation } from '@/composables/useFlowQuery.ts'
import { toast } from 'vue-sonner'
import { computed } from 'vue'
import { mapToVueFlow } from '@/features/flow/flow.mapper.ts'

const { data: flowData, isPending } = useFlowQuery()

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
</script>

<template>
  <section class="h-screen w-full overflow-scroll">
    <FlowCanvas :nodes="flow.nodes" :edges="flow.edges" />

    <UButton v-if="isPending">Looading</UButton>
    <UButton v-else>DONE</UButton>

    <USlideover>
      <UButton label="Open" color="neutral" variant="subtle" />

      <template #content> </template>
    </USlideover>
  </section>
</template>

<style scoped></style>
