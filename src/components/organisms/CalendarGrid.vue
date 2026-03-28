<template>
  <div class="cal-grid">
    <!-- Header navigation -->
    <div class="cal-grid__nav">
      <AppButton variant="ghost" size="sm" icon-only @click="calendar.prevMonth()">
        <template #icon>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </template>
      </AppButton>
      <h2 class="cal-grid__month">{{ calendar.monthLabel.value }}</h2>
      <AppButton variant="ghost" size="sm" icon-only @click="calendar.nextMonth()">
        <template #icon>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </template>
      </AppButton>
      <AppButton variant="ghost" size="sm" @click="calendar.goToToday()">{{
        t.calendar.today
      }}</AppButton>
    </div>

    <!-- Weekday headers -->
    <div class="cal-grid__weekdays">
      <span v-for="day in weekdays" :key="day" class="cal-grid__weekday">{{ day }}</span>
    </div>

    <!-- Day cells -->
    <div class="cal-grid__cells">
      <CalendarCell
        v-for="day in calendar.calendarDays.value"
        :key="day.date"
        :day="day"
        :tasks="getTasksForDate(day.date)"
        :selected="selectedDate === day.date"
        @select="emit('selectDate', $event)"
      />
    </div>

    <!-- Selected day task list -->
    <div v-if="selectedDate" class="cal-grid__day-detail">
      <div class="cal-grid__day-detail-header">
        <div>
          <h3 class="cal-grid__day-detail-title">{{ formatSelectedDate }}</h3>
          <p class="cal-grid__day-detail-count">
            {{
              t.calendar.taskCount
                .replace('{count}', String(selectedDayTasks.length))
                .replace('{duration}', formatDuration(selectedDayTotalMinutes))
            }}
          </p>
        </div>
        <AppButton variant="ghost" size="sm" icon-only @click="emit('selectDate', '')">
          <template #icon>
            <svg
              width="14"
              height="14"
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

      <div v-if="selectedDayTasks.length" class="cal-grid__day-tasks">
        <div
          v-for="task in sortedSelectedDayTasks"
          :key="task.id"
          class="cal-grid__day-task"
          @click="emit('viewTask', task.id)"
        >
          <div class="cal-grid__day-task-info">
            <span :class="['cal-grid__day-task-dot', `cal-grid__day-task-dot--${task.priority}`]" />
            <span class="cal-grid__day-task-title">{{ task.title }}</span>
          </div>

          <div class="cal-grid__day-task-meta">
            <span v-if="getTaskSlot(task.id)" class="cal-grid__day-task-time">
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              {{ getTaskSlot(task.id)!.startTime }} - {{ getTaskSlot(task.id)!.endTime }}
            </span>
            <StatusBadge :status="task.status" />
          </div>
        </div>

        <!-- Reschedule button -->
        <div v-if="hasPlannedSlots" class="cal-grid__reschedule-action">
          <AppButton variant="secondary" size="sm" @click="showReschedule = true">
            <template #icon>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
            </template>
            {{ t.reschedule.title }}
          </AppButton>
        </div>
      </div>

      <div v-else class="cal-grid__day-empty">
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        <p>{{ t.calendar.noTasks }}</p>
        <AppButton variant="ghost" size="sm" @click="goToPlanner">
          <template #icon>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </template>
          {{ t.calendar.createPlan }}
        </AppButton>
      </div>
    </div>

    <!-- Reschedule Modal -->
    <Teleport to="body">
      <div
        v-if="showReschedule && selectedDate"
        class="modal-overlay"
        @click.self="showReschedule = false"
      >
        <DayReschedulePanel
          :date="selectedDate"
          @close="showReschedule = false"
          @applied="handleRescheduleApplied"
        />
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useCalendar } from '@/composables/useCalendar'
import { useTaskStore, type Task } from '@/stores/task.store'
import { useI18n } from '@/i18n'
import CalendarCell from '@/components/molecules/CalendarCell.vue'
import StatusBadge from '@/components/atoms/StatusBadge.vue'
import AppButton from '@/components/atoms/AppButton.vue'
import DayReschedulePanel from '@/components/organisms/DayReschedulePanel.vue'

const props = defineProps<{
  tasks: Task[]
  selectedDate?: string
}>()

const emit = defineEmits<{
  selectDate: [date: string]
  viewTask: [id: string]
}>()

const router = useRouter()
const store = useTaskStore()
const calendar = useCalendar()
const { t } = useI18n()

const showReschedule = ref(false)

const weekdays = computed(() => t.value.calendar.weekdays)

function getTasksForDate(date: string): Task[] {
  return props.tasks.filter((t) => t.dueDate === date)
}

const selectedDayTasks = computed(() =>
  props.selectedDate ? getTasksForDate(props.selectedDate) : [],
)

const sortedSelectedDayTasks = computed(() => {
  return [...selectedDayTasks.value].sort((a, b) => {
    const slotA = store.getTaskPlannedSlot(a.id)
    const slotB = store.getTaskPlannedSlot(b.id)
    if (slotA && slotB) {
      return slotA.startTime.localeCompare(slotB.startTime)
    }
    if (slotA) return -1
    if (slotB) return 1
    const p: Record<string, number> = { high: 0, medium: 1, low: 2 }
    return (p[a.priority] ?? 1) - (p[b.priority] ?? 1)
  })
})

const selectedDayTotalMinutes = computed(() =>
  selectedDayTasks.value.reduce((sum, t) => sum + t.estimatedMinutes, 0),
)

function getTaskSlot(taskId: string) {
  return store.getTaskPlannedSlot(taskId)
}

const locale = computed(() =>
  t.value.calendar.subtitle === 'View your tasks by date' ? 'en-US' : 'fr-FR',
)

const formatSelectedDate = computed(() => {
  if (!props.selectedDate) return ''
  return new Date(props.selectedDate).toLocaleDateString(locale.value, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
})

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}min`
  if (m === 0) return `${h}h`
  return `${h}h${m}min`
}

function goToPlanner() {
  router.push('/planner')
}

const hasPlannedSlots = computed(() => {
  if (!props.selectedDate) return false
  return store.getPlannedSlotsByDate(props.selectedDate).length > 0
})

function handleRescheduleApplied() {
  showReschedule.value = false
}
</script>

<style scoped>
.cal-grid {
  display: flex;
  flex-direction: column;
  gap: var(--s-4);
}

.cal-grid__nav {
  display: flex;
  align-items: center;
  gap: var(--s-3);
}

.cal-grid__month {
  font-family: var(--font-display);
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--c-text);
  flex: 1;
  text-align: center;
  text-transform: capitalize;
}

.cal-grid__weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: var(--s-1);
}

.cal-grid__weekday {
  font-size: 0.75rem;
  font-family: var(--font-mono);
  font-weight: 500;
  color: var(--c-text-subtle);
  text-align: center;
  padding: var(--s-1) 0;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.cal-grid__cells {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: var(--s-1);
}

/* Day detail panel */
.cal-grid__day-detail {
  background: var(--c-surface);
  border: 1px solid var(--c-accent);
  border-radius: var(--r-lg);
  padding: var(--s-4);
  animation: fadeIn 0.25s both;
}

.cal-grid__day-detail-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: var(--s-3);
}

.cal-grid__day-detail-title {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 600;
  color: var(--c-text);
  text-transform: capitalize;
}

.cal-grid__day-detail-count {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--c-text-muted);
  margin-top: var(--s-1);
}

.cal-grid__day-tasks {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.cal-grid__day-task {
  display: flex;
  flex-direction: column;
  gap: var(--s-1);
  padding: var(--s-3);
  background: var(--c-surface-2);
  border: 1px solid var(--c-border);
  border-radius: var(--r-md);
  cursor: pointer;
  transition: all var(--t-fast);
}
.cal-grid__day-task:hover {
  background: var(--c-surface-3);
  border-color: var(--c-border-hover);
}

.cal-grid__day-task-info {
  display: flex;
  align-items: center;
  gap: var(--s-2);
}

.cal-grid__day-task-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}
.cal-grid__day-task-dot--low {
  background: var(--c-priority-low);
}
.cal-grid__day-task-dot--medium {
  background: var(--c-priority-medium);
}
.cal-grid__day-task-dot--high {
  background: var(--c-priority-high);
}

.cal-grid__day-task-title {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--c-text);
}

.cal-grid__day-task-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-2);
  padding-left: calc(var(--s-2) + 8px);
}

.cal-grid__day-task-time {
  display: flex;
  align-items: center;
  gap: var(--s-1);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--c-accent);
}

.cal-grid__day-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s-3);
  padding: var(--s-6) var(--s-4);
  color: var(--c-text-subtle);
  text-align: center;
}

.cal-grid__day-empty p {
  font-size: 0.85rem;
  color: var(--c-text-muted);
}

.cal-grid__reschedule-action {
  padding-top: var(--s-2);
  border-top: 1px solid var(--c-border);
  margin-top: var(--s-2);
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s both;
  padding: var(--s-4);
}
</style>
