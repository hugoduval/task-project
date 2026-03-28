<template>
  <div class="reschedule-panel">
    <div class="reschedule-header">
      <h3 class="reschedule-title">{{ t.reschedule.title }}</h3>
      <AppButton variant="ghost" size="sm" icon-only @click="emit('close')">
        <template #icon>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </template>
      </AppButton>
    </div>

    <div class="reschedule-body">
      <div class="reschedule-status">
        <div class="reschedule-stat">
          <span class="reschedule-stat-value">{{ completedCount }}</span>
          <span class="reschedule-stat-label">{{ t.reschedule.completed }}</span>
        </div>
        <div class="reschedule-stat">
          <span class="reschedule-stat-value">{{ remainingCount }}</span>
          <span class="reschedule-stat-label">{{ t.reschedule.remaining }}</span>
        </div>
        <div v-if="overtime > 0" class="reschedule-stat reschedule-stat--warning">
          <span class="reschedule-stat-value">+{{ formatDuration(overtime) }}</span>
          <span class="reschedule-stat-label">{{ t.reschedule.overtime }}</span>
        </div>
      </div>

      <div v-if="completedTasks.length > 0" class="reschedule-section">
        <h4 class="reschedule-section-title">{{ t.reschedule.logTime }}</h4>
        <div class="reschedule-tasks">
          <div v-for="item in completedTasks" :key="item.slot.taskId" class="reschedule-task">
            <div class="reschedule-task-info">
              <span class="reschedule-task-name">{{ item.task?.title }}</span>
              <span class="reschedule-task-time"
                >{{ item.slot.startTime }} - {{ item.slot.endTime }}</span
              >
            </div>
            <div class="reschedule-task-input">
              <input
                type="number"
                :value="getLoggedMinutes(item.slot.taskId)"
                @input="handleTimeInput(item.slot.taskId, $event)"
                min="1"
                class="reschedule-input"
                :placeholder="String(item.task?.estimatedMinutes ?? 60)"
              />
              <span class="reschedule-input-unit">min</span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="hasChanges && previewSlots.length > 0" class="reschedule-preview">
        <h4 class="reschedule-section-title">{{ t.reschedule.newSchedule }}</h4>
        <div class="reschedule-new-slots">
          <div v-for="(slot, index) in previewSlots" :key="index" class="reschedule-new-slot">
            <span class="reschedule-new-time">{{ slot.startTime }} - {{ slot.endTime }}</span>
            <span class="reschedule-new-name">{{ getTaskTitle(slot.taskId) }}</span>
          </div>
        </div>
        <p class="reschedule-preview-note">{{ t.reschedule.adjustNote }}</p>
      </div>

      <div v-if="remainingCount === 0" class="reschedule-empty">
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
        <p>{{ t.reschedule.allDone }}</p>
      </div>
    </div>

    <div class="reschedule-footer">
      <AppButton variant="ghost" @click="emit('close')">{{ t.modal.cancel }}</AppButton>
      <AppButton variant="primary" :disabled="!hasChanges" @click="applyReschedule">
        <template #icon>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </template>
        {{ t.reschedule.apply }}
      </AppButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useTaskStore, type PlannedTaskSlot } from '@/stores/task.store'
import { useDayRescheduler } from '@/composables/useDayRescheduler'
import { useI18n } from '@/i18n'
import AppButton from '@/components/atoms/AppButton.vue'

const props = defineProps<{
  date: string
}>()

const emit = defineEmits<{
  close: []
  applied: []
}>()

const store = useTaskStore()
const { t } = useI18n()
const {
  logTime,
  getEntry,
  getRemainingSlots,
  getCompletedTasks,
  calculateOvertime,
  rescheduleDay,
} = useDayRescheduler()

const loggedMinutes = ref<Record<string, number>>({})

const todaySlots = computed(() => store.getPlannedSlotsByDate(props.date))

const completedTasks = computed(() => {
  const now = new Date()
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const today = now.toISOString().slice(0, 10)

  if (props.date !== today) {
    return todaySlots.value
      .map((slot) => ({ slot, task: store.getTaskById(slot.taskId) }))
      .filter((item) => item.task)
  }

  return todaySlots.value
    .filter((slot) => slot.endTime <= currentTime)
    .map((slot) => ({ slot, task: store.getTaskById(slot.taskId) }))
    .filter(
      (
        item,
      ): item is {
        slot: PlannedTaskSlot
        task: NonNullable<ReturnType<typeof store.getTaskById>>
      } => item.task !== undefined,
    )
})

const remainingSlots = computed(() => {
  const now = new Date()
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const today = now.toISOString().slice(0, 10)

  if (props.date !== today) {
    return todaySlots.value
  }

  return todaySlots.value.filter((slot) => slot.startTime > currentTime)
})

const completedCount = computed(() => completedTasks.value.length)
const remainingCount = computed(() => remainingSlots.value.length)
const overtime = computed(() => calculateOvertime(props.date))

function getLoggedMinutes(taskId: string): number {
  return loggedMinutes.value[taskId] ?? getEntry(taskId)?.actualMinutes ?? 0
}

function handleTimeInput(taskId: string, event: Event) {
  const value = parseInt((event.target as HTMLInputElement).value) || 0
  loggedMinutes.value[taskId] = value
}

const previewSlots = computed(() => {
  for (const [taskId, minutes] of Object.entries(loggedMinutes.value)) {
    if (minutes > 0) {
      logTime(taskId, minutes)
    }
  }
  const result = rescheduleDay(props.date)
  return result.newSlots
})

const hasChanges = computed(() => {
  if (Object.keys(loggedMinutes.value).length === 0) {
    return remainingSlots.value.length > 0
  }
  return Object.entries(loggedMinutes.value).some(([_, value]) => value > 0)
})

function getTaskTitle(taskId: string): string {
  return store.getTaskById(taskId)?.title ?? ''
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}min`
  if (m === 0) return `${h}h`
  return `${h}h${m}min`
}

function applyReschedule() {
  for (const [taskId, minutes] of Object.entries(loggedMinutes.value)) {
    if (minutes > 0) {
      logTime(taskId, minutes)
    }
  }

  const result = rescheduleDay(props.date)
  if (result.newSlots.length > 0) {
    store.clearPlannedSlotsForDate(props.date)
    store.exportPlanToCalendar(result.newSlots)
  }

  emit('applied')
  emit('close')
}

onMounted(() => {
  for (const item of completedTasks.value) {
    const entry = getEntry(item.slot.taskId)
    if (entry?.actualMinutes) {
      loggedMinutes.value[item.slot.taskId] = entry.actualMinutes
    }
  }
})
</script>

<style scoped>
.reschedule-panel {
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--r-lg);
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.reschedule-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--s-4);
  border-bottom: 1px solid var(--c-border);
  flex-shrink: 0;
}

.reschedule-title {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 600;
  color: var(--c-text);
}

.reschedule-body {
  padding: var(--s-4);
  display: flex;
  flex-direction: column;
  gap: var(--s-4);
  overflow-y: auto;
  flex: 1;
  min-height: 0;
}

.reschedule-status {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: var(--s-3);
  padding: var(--s-3);
  background: var(--c-surface-2);
  border-radius: var(--r-md);
}

.reschedule-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: var(--s-2);
  border-radius: var(--r-sm);
  text-align: center;
}

.reschedule-stat--warning {
  background: var(--c-warning-dim);
}

.reschedule-stat-label {
  font-size: 0.7rem;
  color: var(--c-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.reschedule-stat-value {
  font-family: var(--font-mono);
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--c-text);
}

.reschedule-stat--warning .reschedule-stat-value {
  color: var(--c-warning);
}

.reschedule-section {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.reschedule-section-title {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--c-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.reschedule-tasks {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.reschedule-task {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-3);
  padding: var(--s-2) var(--s-3);
  background: var(--c-surface-2);
  border-radius: var(--r-sm);
}

.reschedule-task-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
}

.reschedule-task-name {
  font-size: 0.85rem;
  color: var(--c-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.reschedule-task-time {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--c-text-muted);
}

.reschedule-task-input {
  display: flex;
  align-items: center;
  gap: var(--s-1);
  flex-shrink: 0;
}

.reschedule-input {
  width: 60px;
  padding: var(--s-1) var(--s-2);
  background: var(--c-surface-3);
  border: 1px solid var(--c-border);
  border-radius: var(--r-sm);
  color: var(--c-text);
  font-family: var(--font-mono);
  font-size: 0.85rem;
  text-align: center;
}

.reschedule-input:focus {
  border-color: var(--c-accent);
  outline: none;
}

.reschedule-input-unit {
  font-size: 0.75rem;
  color: var(--c-text-muted);
}

.reschedule-preview {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
  padding: var(--s-3);
  background: var(--c-accent-glow);
  border: 1px solid var(--c-accent);
  border-radius: var(--r-md);
}

.reschedule-new-slots {
  display: flex;
  flex-direction: column;
  gap: var(--s-1);
}

.reschedule-new-slot {
  display: flex;
  align-items: center;
  gap: var(--s-2);
  font-size: 0.85rem;
}

.reschedule-new-time {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--c-accent);
  min-width: 90px;
}

.reschedule-new-name {
  color: var(--c-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.reschedule-preview-note {
  font-size: 0.75rem;
  color: var(--c-text-muted);
  font-style: italic;
}

.reschedule-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s-3);
  padding: var(--s-6);
  color: var(--c-text-subtle);
  text-align: center;
}

.reschedule-empty p {
  font-size: 0.85rem;
  color: var(--c-text-muted);
}

.reschedule-footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--s-2);
  padding: var(--s-4);
  border-top: 1px solid var(--c-border);
  flex-shrink: 0;
}

@media (max-width: 480px) {
  .reschedule-panel {
    max-width: 100%;
    max-height: 100%;
    border-radius: 0;
    border: none;
  }

  .reschedule-status {
    grid-template-columns: repeat(3, 1fr);
  }

  .reschedule-task {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--s-2);
  }

  .reschedule-task-input {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
