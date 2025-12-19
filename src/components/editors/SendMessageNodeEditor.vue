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

type RawAttachment = {
  id?: string
  name?: string
  url?: string
  attachment?: string
  type?: string
  mimeType?: string
  size?: number
}

type RawPayloadItem = {
  id?: string
  type?: string
  text?: string
  name?: string
  attachment?: string
  url?: string
  mimeType?: string
  size?: number
}

const props = defineProps<{
  node: FlowApiNode
}>()

const emit = defineEmits<{
  (e: 'change', payload: Partial<FlowApiNode['data']>): void
  (e: 'validation', status: { invalid: boolean }): void
}>()

const messageSchema = z
  .string()
  .min(1, 'Message text is required')
  .max(1000, 'Message cannot exceed 1,000 characters')

const attachments = ref<AttachmentField[]>([])
const messages = ref<MessageField[]>([])
const messageErrors = ref<Record<string, string>>({})
const uploadFiles = ref<File[] | null>(null)

const createId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`

const hydrateMessages = (node: FlowApiNode | undefined): MessageField[] => {
  const payload = node?.data?.payload
  if (!Array.isArray(payload)) return []

  return payload
    .filter((item: RawPayloadItem) => !item.type || item.type === 'text')
    .map((item: RawPayloadItem, index) => ({
      id: item.id ?? createId(`msg-${index}`),
      text: typeof item.text === 'string' ? item.text : '',
    }))
}

const hydrateAttachments = (node: FlowApiNode | undefined): AttachmentField[] => {
  const payload = node?.data?.payload ?? []
  const rawAttachments = (node?.data?.attachments ?? []) as RawAttachment[]
  const inline = Array.isArray(payload)
    ? payload
        .filter((item: RawPayloadItem) => item.type === 'attachment')
        .map((item: RawPayloadItem, index) => ({
          id: item.id ?? createId(`inline-att-${index}`),
          name: item.name ?? `Attachment ${index + 1}`,
          url: item.attachment ?? item.url,
          type: item.mimeType ?? item.type ?? 'image',
          size: item.size,
          previewUrl: item.attachment ?? item.url,
        }))
    : []

  return [
    ...inline,
    ...rawAttachments.map((item: RawAttachment, index: number) => ({
      id: item.id ?? createId(`att-${index}`),
      name: item.name ?? `Attachment ${index + 1}`,
      url: item.url ?? item.attachment,
      type: item.type ?? item.mimeType ?? 'image',
      size: item.size,
      previewUrl: item.url ?? item.attachment,
    })),
  ]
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
      url: attachment.previewUrl ?? attachment.url,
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
  if (type && type.startsWith('image/')) return true
  const source = (attachment.url ?? attachment.previewUrl ?? attachment.name)?.split('?')[0]
  if (!source) return false
  return /\.(png|jpe?g|gif|webp|svg)$/i.test(source)
}

const fileToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

const handleFileSelect = async (files: File[]) => {
  if (!files.length) return

  const nextAttachments = await Promise.all(
    files.map(async (file) => {
      const dataUrl = await fileToDataUrl(file)
      return {
        id: createId('att'),
        name: file.name,
        file,
        type: file.type,
        size: file.size,
        previewUrl: dataUrl,
        url: dataUrl,
      }
    }),
  )

  attachments.value = [...attachments.value, ...nextAttachments]
  emitChange()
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
const hasErrors = computed(
  () => Object.keys(messageErrors.value).length > 0 || messages.value.length === 0,
)

watch(
  hasErrors,
  (value) => {
    emit('validation', { invalid: value })
  },
  { immediate: true },
)

watch(
  uploadFiles,
  async (value) => {
    if (!value?.length) return
    await handleFileSelect(value)
    uploadFiles.value = null
  },
  { deep: true },
)

defineExpose({
  __test: {
    messages,
    attachments,
    addMessage,
    removeMessage,
    updateMessage,
    removeAttachment,
    handleFileSelect,
  },
})
</script>

<template>
  <div class="space-y-8">
    <section>
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-slate-800">Message Content</h3>
        <UButton
          icon="lucide:square-plus"
          size="xs"
          variant="soft"
          color="primary"
          @click="addMessage"
        >
          Add Message
        </UButton>
      </div>

      <div
        v-if="messages.length === 0"
        class="mt-3 rounded-md border border-dashed p-4 text-sm text-slate-500"
      >
        No message content yet. Click “Add Message” to start composing the outgoing message.
      </div>

      <div class="mt-4 space-y-4">
        <div
          v-for="(message, index) in messages"
          :key="message.id"
          class="rounded-lg border border-slate-200 p-2"
        >
          <div class="flex items-center justify-between">
            <label class="text-sm font-medium text-slate-800"> Message {{ index + 1 }} </label>
            <UButton
              icon="lucide:trash-2"
              size="xs"
              color="error"
              variant="outline"
              @click="removeMessage(message.id)"
            >
              Remove
            </UButton>
          </div>

          <UTextarea
            class="mt-2 w-full"
            :rows="3"
            :model-value="message.text"
            @update:model-value="(val: string) => updateMessage(message.id, val)"
          />
          <p v-if="messageErrors[message.id]" class="mt-1 text-xs text-rose-600">
            {{ messageErrors[message.id] }}
          </p>
        </div>
      </div>
    </section>

    <section>
      <div class="space-y-3">
        <h3 class="text-base font-semibold text-slate-800">Attachments</h3>
        <UFileUpload
          color="primary"
          highlight
          icon="i-lucide-image"
          label="drop files here"
          description="SVG, PNG, JPG or GIF (max. 2MB)"
          v-model="uploadFiles"
          class="w-full"
          multiple
          accept="image/*,application/pdf"
        />
      </div>

      <div
        v-if="!hasAttachments"
        class="mt-3 rounded-md border border-warning-500 p-4 text-sm text-slate-500"
      >
        No attachments yet. Drop files in the drop zone above.
      </div>

      <div v-else class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="attachment in attachments"
          :key="attachment.id"
          class="relative overflow-hidden rounded-lg border border-slate-200"
        >
          <UTooltip text="Remove attachment" placement="top">
            <UButton
              icon="i-heroicons-x-mark"
              size="2xs"
              color="error"
              variant="soft"
              class="absolute right-0 top-0 cursor-pointer"
              aria-label="Remove attachment"
              @click="removeAttachment(attachment.id)"
            />
          </UTooltip>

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
