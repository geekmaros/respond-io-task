<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { FlowApiNode } from '@/types/flow.types'

type DaySchedule = {
  day: string
  start: string
  end: string
}

type BusinessHours = {
  schedule: DaySchedule[]
  timezone: string
}

const props = defineProps<{
  node: FlowApiNode
}>()

const emit = defineEmits<{
  (e: 'change', payload: Partial<FlowApiNode['data']>): void
  (e: 'validation', status: { invalid: boolean }): void
}>()

const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const timezones = [
  'UTC',
  'GMT',
  'America/New_York',
  'Europe/London',
  'Asia/Kuala_Lumpur',
  'Asia/Singapore',
]

const buildSchedule = (node: FlowApiNode): DaySchedule[] => {
  const existing = Array.isArray(node.data?.schedule) ? node.data?.schedule : []
  const legacyStart = node.data?.start ?? '09:00'
  const legacyEnd = node.data?.end ?? '17:00'

  return daysOfWeek.map((day) => {
    const found = existing.find((slot) => slot.day === day)
    return {
      day,
      start: found?.start ?? legacyStart,
      end: found?.end ?? legacyEnd,
    }
  })
}

const businessHours = ref<BusinessHours>({
  schedule: buildSchedule(props.node),
  timezone: props.node.data?.timezone ?? 'UTC',
})

const error = ref<string | null>(null)

const timePattern = /^\d{2}:\d{2}$/

const validate = () => {
  for (const slot of businessHours.value.schedule) {
    if (!timePattern.test(slot.start) || !timePattern.test(slot.end)) {
      error.value = 'Time must be in HH:MM format'
      return
    }
    if (slot.start >= slot.end) {
      error.value = 'Start time must be before end time'
      return
    }
  }
  error.value = null
}

const emitState = () => {
  emit('change', businessHours.value)
  emit('validation', { invalid: Boolean(error.value) })
}

watch(
  () => props.node,
  (node) => {
    businessHours.value = {
      schedule: buildSchedule(node),
      timezone: node.data?.timezone ?? 'UTC',
    }
    validate()
    emitState()
  },
  { immediate: true, deep: true },
)

watch(
  businessHours,
  () => {
    validate()
    emitState()
  },
  { deep: true },
)

const hasErrors = computed(() => Boolean(error.value))

const updateSlot = (day: string, key: 'start' | 'end', value: string) => {
  businessHours.value = {
    ...businessHours.value,
    schedule: businessHours.value.schedule.map((slot) =>
      slot.day === day ? { ...slot, [key]: value } : slot,
    ),
  }
}

defineExpose({
  __test: {
    businessHours,
  },
})
</script>

<template>
  <div class="space-y-6">
    <div>
      <h3 class="text-base font-semibold text-slate-800 mb-2">Business Hours</h3>
      <div class="rounded-md border border-dashed p-4 space-y-3">
        <div class="grid grid-cols-3 text-xs font-semibold text-slate-500">
          <span>Day</span>
          <span class="col-span-2">Time</span>
        </div>

        <div
          v-for="slot in businessHours.schedule"
          :key="slot.day"
          class="grid grid-cols-3 items-center gap-3"
        >
          <div class="text-sm font-medium text-slate-700">{{ slot.day }}</div>
          <div class="flex items-center gap-2">
            <UInput
              type="time"
              :model-value="slot.start"
              class="w-full"
              @update:model-value="(val: string) => updateSlot(slot.day, 'start', val)"
            />
            <span class="text-xs text-slate-500">to</span>
            <UInput
              type="time"
              :model-value="slot.end"
              class="w-full"
              @update:model-value="(val: string) => updateSlot(slot.day, 'end', val)"
            />
          </div>
        </div>
      </div>
    </div>

    <div>
      <label class="text-sm font-medium text-slate-700 mb-1 block">Time Zone</label>
      <USelect v-model="businessHours.timezone" :items="timezones" class="w-full" />
    </div>

    <p v-if="hasErrors" class="text-xs text-rose-600">
      {{ error }}
    </p>
  </div>
</template>

<style scoped></style>
