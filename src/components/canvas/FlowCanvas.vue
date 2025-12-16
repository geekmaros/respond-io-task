<script setup lang="ts">
import { VueFlow } from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'

import { MiniMap } from '@vue-flow/minimap'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/controls/dist/style.css'
import type { Node, Edge } from '@vue-flow/core'
import BaseNode from '@/components/nodes/BaseNode.vue'

defineProps<{
  nodes: Node[]
  edges: Edge[]
}>()
</script>

<template>
  <div class="h-[90vh] w-full">
    <VueFlow :nodes="nodes" :edges="edges" fit-view>
      <Background pattern-color="#aaa" :gap="8" />
      <Controls />
      <MiniMap />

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
