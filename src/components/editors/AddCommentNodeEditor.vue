<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { z } from 'zod'
import type { FlowApiNode } from '@/types/flow.types'

const props = defineProps<{
  node: FlowApiNode
}>()

const emit = defineEmits<{
  (e: 'change', payload: Partial<FlowApiNode['data']>): void
  (e: 'validation', status: { invalid: boolean }): void
}>()

const commentSchema = z
  .string()
  .min(1, 'Comment is required')
  .max(1000, 'Comment must be under 1000 characters')

const comment = ref<string>(props.node.data?.comment ?? '')
const error = ref<string | null>(null)

const validate = (value: string) => {
  const result = commentSchema.safeParse(value)
  if (result.success) {
    error.value = null
  } else {
    error.value = result.error.issues[0]?.message ?? 'Invalid comment'
  }
}

const emitState = () => {
  emit('change', { comment: comment.value })
  emit('validation', { invalid: Boolean(error.value) })
}

watch(
  () => props.node,
  (node) => {
    comment.value = node.data?.comment ?? ''
    validate(comment.value)
    emitState()
  },
  { immediate: true, deep: true },
)

watch(comment, (value) => {
  validate(value)
  emitState()
})

const hasErrors = computed(() => Boolean(error.value))

const clearComment = () => {
  comment.value = ''
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h3 class="text-base font-semibold text-slate-800">Comment</h3>
      <UButton
        icon="lucide:trash-2"
        size="xs"
        color="error"
        variant="outline"
        @click="clearComment"
        :disabled="!comment"
      >
        Remove
      </UButton>
    </div>

    <UTextarea
      :rows="4"
      class="w-full"
      :model-value="comment"
      placeholder="Add a comment"
      @update:model-value="(val: string) => (comment = val)"
    />
    <p v-if="hasErrors" class="text-xs text-rose-600">
      {{ error }}
    </p>
  </div>
</template>

<style scoped></style>
