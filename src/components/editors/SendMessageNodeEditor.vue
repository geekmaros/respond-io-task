<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { z } from 'zod'
import type { FlowApiNode } from '@/types/flow.types'

type MessageField = {
  id: string
  text: string
}

type AttachmentField = {
  id: string
  name: string
  url?: string
  type?: string
  size?: number
  file?: File
  previewUrl?: string
}

const props = defineProps<{
  node: FlowApiNode
}>()

const emit = defineEmits<{
  (e: 'change', payload: Partial<FlowApiNode['data']>): void
}>()

const messageSchema = z
  .string()
  .min(1, 'Message text is required')
  .max(1000, 'Message cannot exceed 1,000 characters')

const attachments = ref<AttachmentField[]>([])
const messages = ref<MessageField[]>([])
const messageErrors = ref<Record<string, string>>({})

const createId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`

const hydrateMessages = (node: FlowApiNode | undefined): MessageField[] => {
  const payload = node?.data?.payload
  if (!Array.isArray(payload)) return []

  return payload.map((item, index) => ({
    id: item.id ?? createId(`msg-${index}`),
    text: typeof item.text === 'string' ? item.text : '',
  }))
}

const hydrateAttachments = (node: FlowApiNode | undefined): AttachmentField[] => {
  const rawAttachments = node?.data?.attachments
  if (!Array.isArray(rawAttachments)) return []

  return rawAttachments.map((item, index) => ({
    id: item.id ?? createId(`att-${index}`),
    name: item.name ?? `Attachment ${index + 1}`,
    url: item.url,
    type: item.type,
    size: item.size,
  }))
}

const revokePreviewUrl = (attachment: AttachmentField) => {
  if (attachment.previewUrl && attachment.previewUrl.startsWith('blob:')) {
    URL.revokeObjectURL(attachment.previewUrl)
  }
}

const emitChange = () => {
  emit('change', {
    payload: messages.value.map((msg) => ({
      id: msg.id,
      text: msg.text,
    })),
    attachments: attachments.value.map((attachment) => ({
      id: attachment.id,
      name: attachment.name,
      url: attachment.url ?? attachment.previewUrl,
      type: attachment.type,
      size: attachment.size,
    })),
  })
}

const validateMessage = (messageId: string, value: string) => {
  const result = messageSchema.safeParse(value)
  if (result.success) {
    const { [messageId]: _, ...rest } = messageErrors.value
    messageErrors.value = rest
  } else {
    messageErrors.value = {
      ...messageErrors.value,
      [messageId]: result.error.issues[0]?.message ?? 'Invalid text',
    }
  }
}

const syncFromNode = (node?: FlowApiNode) => {
  attachments.value.forEach(revokePreviewUrl)
  messages.value = hydrateMessages(node)
  attachments.value = hydrateAttachments(node)
  messageErrors.value = {}

  messages.value.forEach((field) => validateMessage(field.id, field.text))
}

watch(
  () => props.node,
  (node) => syncFromNode(node),
  { immediate: true, deep: true },
)

onBeforeUnmount(() => {
  attachments.value.forEach(revokePreviewUrl)
})

const isImageAttachment = (attachment: AttachmentField) => {
  const type = attachment.type?.toLowerCase()
  if (type) return type.startsWith('image/')
  const source = attachment.url ?? attachment.name
  if (!source) return false
  return /\.(png|jpe?g|gif|webp|svg)$/i.test(source)
}

const handleFileSelect = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (!input.files?.length) return

  const nextAttachments = Array.from(input.files).map((file) => ({
    id: createId('att'),
    name: file.name,
    file,
    type: file.type,
    size: file.size,
    previewUrl: URL.createObjectURL(file),
  }))

  attachments.value = [...attachments.value, ...nextAttachments]
  emitChange()
  input.value = ''
}

const removeAttachment = (attachmentId: string) => {
  const target = attachments.value.find((item) => item.id === attachmentId)
  if (target) {
    revokePreviewUrl(target)
  }
  attachments.value = attachments.value.filter((item) => item.id !== attachmentId)
  emitChange()
}

const addMessage = () => {
  const newField = { id: createId('msg'), text: '' }
  messages.value = [...messages.value, newField]
  validateMessage(newField.id, newField.text)
  emitChange()
}

const removeMessage = (messageId: string) => {
  const { [messageId]: _, ...rest } = messageErrors.value
  messageErrors.value = rest
  messages.value = messages.value.filter((msg) => msg.id !== messageId)
  emitChange()
}

const updateMessage = (messageId: string, value: string) => {
  messages.value = messages.value.map((msg) =>
    msg.id === messageId ? { ...msg, text: value } : msg,
  )
  validateMessage(messageId, value)
  emitChange()
}

const hasAttachments = computed(() => attachments.value.length > 0)
</script>

<template>
  <div class="space-y-8">
    <section>
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-slate-800">Message Content</h3>
        <button
          class="rounded-md border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-100"
          type="button"
          @click="addMessage"
        >
          Add Text
        </button>
      </div>

      <div
        v-if="messages.length === 0"
        class="mt-3 rounded-md border border-dashed p-4 text-sm text-slate-500"
      >
        No message content yet. Click “Add Text” to start composing the outgoing message.
      </div>

      <div class="mt-4 space-y-4">
        <div
          v-for="(message, index) in messages"
          :key="message.id"
          class="rounded-lg border border-slate-200 p-4"
        >
          <div class="flex items-center justify-between">
            <label class="text-sm font-medium text-slate-800"> Message {{ index + 1 }} </label>
            <button
              class="text-xs font-semibold text-rose-600 hover:text-rose-500"
              type="button"
              @click="removeMessage(message.id)"
            >
              Remove
            </button>
          </div>

          <textarea
            class="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
            rows="3"
            :value="message.text"
            @input="updateMessage(message.id, ($event.target as HTMLTextAreaElement).value)"
          />
          <p v-if="messageErrors[message.id]" class="mt-1 text-xs text-rose-600">
            {{ messageErrors[message.id] }}
          </p>
        </div>
      </div>
    </section>

    <section>
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-slate-800">Attachments</h3>
        <label
          class="cursor-pointer rounded-md border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Upload Files
          <input class="sr-only" multiple type="file" @change="handleFileSelect" />
        </label>
      </div>

      <div
        v-if="!hasAttachments"
        class="mt-3 rounded-md border border-dashed p-4 text-sm text-slate-500"
      >
        No attachments yet. Drop files here or use the upload button.
      </div>

      <div v-else class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="attachment in attachments"
          :key="attachment.id"
          class="relative overflow-hidden rounded-lg border border-slate-200"
        >
          <button
            class="absolute right-2 top-2 rounded-full bg-white/80 p-1 text-xs font-bold text-rose-600 shadow hover:bg-white"
            type="button"
            @click="removeAttachment(attachment.id)"
            aria-label="Remove attachment"
          >
            ×
          </button>

          <div class="h-32 w-full bg-slate-100">
            <img
              v-if="isImageAttachment(attachment)"
              :src="attachment.previewUrl ?? attachment.url"
              :alt="attachment.name"
              class="size-full object-cover"
            />
            <div v-else class="flex size-full items-center justify-center text-sm text-slate-500">
              {{ attachment.type ?? 'File' }}
            </div>
          </div>

          <div class="border-t border-slate-100 p-3">
            <p class="truncate text-sm font-semibold text-slate-800">{{ attachment.name }}</p>
            <p class="text-xs text-slate-500">
              {{ attachment.type ?? 'unknown' }}
              <span v-if="attachment.size">· {{ (attachment.size / 1024).toFixed(1) }} KB</span>
            </p>
            <a
              v-if="attachment.url"
              :href="attachment.url"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-2 inline-block text-xs font-semibold text-slate-600 underline hover:text-slate-800"
            >
              Preview
            </a>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped></style>
