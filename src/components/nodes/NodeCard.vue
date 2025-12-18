<script setup lang="ts">
import { computed } from 'vue'
import { TONE_COLORS } from '@/features/flow/edgeSemantics'

const props = defineProps<{
  title: string | undefined
  icon?: string
  tone?: 'entry' | 'decision' | 'continuation' | 'comment'
}>()

const iconColor = computed(() => {
  if (!props.tone) return undefined
  return TONE_COLORS[props.tone]
})
</script>

<template>
  <UCard
    :ui="{
      root: '',
      header: ' sm:p-3',
      body: 'inset-0 sm:px-1 py-1 sm:p-3',
    }"
    varint="solid"
    class="min-w-[250px] max-w-[300px] bg-white shadow-sm"
  >
    <template #header>
      <div class="flex items-center space-x-2">
        <UIcon :name="icon" v-if="icon" class="size-5" :style="{ color: iconColor }"></UIcon>
        <h3 class="text-md font-semibold capitalize">{{ title }}</h3>
      </div>
    </template>

    <div class="text-sm font-medium text-gray-500">
      <slot />
    </div>
  </UCard>
</template>

<style scoped></style>
