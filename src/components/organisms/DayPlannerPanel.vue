<template>
  <div class="planner">
    <!-- Config panel -->
    <div class="planner__config">
      <h3 class="planner__config-title">{{ t.planner.config }}</h3>
      <div class="planner__config-row">
        <AppInput v-model="config.date" type="date" :label="t.planner.date" />
        <AppInput
          v-model="config.startHourStr"
          type="number"
          :label="t.planner.startHour"
          placeholder="9"
        />
        <AppInput
          v-model="config.endHourStr"
          type="number"
          :label="t.planner.endHour"
          placeholder="17"
        />
      </div>
      <div class="planner__config-row">
        <AppInput
          v-model="config.lunchStr"
          type="number"
          :label="t.planner.lunch"
          placeholder="45"
        />
        <AppInput
          v-model="config.breakStr"
          type="number"
          :label="t.planner.shortBreak"
          placeholder="10"
        />
      </div>

      <!-- Task selector -->
      <div class="planner__task-select">
        <span class="planner__label">{{ t.planner.selectTasks }}</span>
        <div class="planner__task-options">
          <label v-for="task in pendingTasks" :key="task.id" class="planner__task-opt">
            <input
              type="checkbox"
              :value="task.id"
              v-model="selectedTaskIds"
              class="planner__checkbox"
            />
            <span class="planner__task-opt-title">{{ task.title }}</span>
            <DurationDisplay :minutes="task.estimatedMinutes" />
            <PriorityBadge :priority="task.priority" />
          </label>
          <p v-if="!pendingTasks.length" class="planner__no-tasks">{{ t.planner.allDone }}</p>
        </div>
      </div>

      <div class="planner__config-actions">
        <span class="planner__summary" v-if="selectedTaskIds.length">
          {{
            t.planner.summary
              .replace('{count}', String(selectedTaskIds.length))
              .replace('{duration}', totalEstimated)
          }}
        </span>
        <AppButton variant="primary" :disabled="!selectedTaskIds.length" @click="generate">
          <template #icon>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </template>
          {{ t.planner.generate }}
        </AppButton>
      </div>
    </div>

    <!-- Generated plan -->
    <div v-if="plan" class="planner__result">
      <div class="planner__result-header">
        <div>
          <h3 class="planner__result-title">
            {{ t.planner.result.replace('{date}', formatDate(plan.date)) }}
          </h3>
          <p class="planner__result-stats">
            <span>{{ formatDuration(plan.totalWorkMinutes) }} {{ t.planner.work }}</span>
            <span class="planner__dot-sep">·</span>
            <span>{{ formatDuration(plan.totalBreakMinutes) }} {{ t.planner.breaks }}</span>
            <span class="planner__dot-sep">·</span>
            <span>{{ plan.startHour }}h – {{ plan.endHour }}h</span>
          </p>
        </div>
        <div class="planner__result-actions">
          <AppButton variant="secondary" size="sm" @click="exportToCalendar">
            <template #icon>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </template>
            {{ t.planner.export }}
          </AppButton>
          <AppButton variant="ghost" size="sm" @click="plan = null">
            {{ t.planner.clear }}
          </AppButton>
        </div>
      </div>

      <div class="planner__timeline">
        <TimeBlock v-for="(slot, i) in plan.slots" :key="i" :slot="slot" />
      </div>

      <!-- Export confirmation -->
      <div v-if="showExportConfirm" class="planner__export-confirm">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
        <span>{{ t.planner.exported }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useTaskStore, type PlannedTaskSlot } from '@/stores/task.store'
import {
  generateDayPlan,
  formatDuration,
  type PlannedDay,
  type TimeSlot,
} from '@/composables/useDayPlanner'
import { useI18n } from '@/i18n'
import AppInput from '@/components/atoms/AppInput.vue'
import AppButton from '@/components/atoms/AppButton.vue'
import DurationDisplay from '@/components/atoms/DurationDisplay.vue'
import PriorityBadge from '@/components/atoms/PriorityBadge.vue'
import TimeBlock from '@/components/molecules/TimeBlock.vue'

const store = useTaskStore()
const { t } = useI18n()
const pendingTasks = computed(() => store.pendingTasks)

const selectedTaskIds = ref<string[]>([])
const plan = ref<PlannedDay | null>(null)
const showExportConfirm = ref(false)

const config = reactive({
  date: new Date().toISOString().slice(0, 10),
  startHourStr: '9',
  endHourStr: '17',
  lunchStr: '45',
  breakStr: '10',
})

const totalEstimated = computed(() => {
  const total = selectedTaskIds.value.reduce((sum, id) => {
    const t = store.getTaskById(id)
    return sum + (t?.estimatedMinutes ?? 0)
  }, 0)
  return formatDuration(total)
})

function generate() {
  const tasks = selectedTaskIds.value.map((id) => store.getTaskById(id)).filter(Boolean) as any[]

  const generated = generateDayPlan(tasks, {
    startHour: parseInt(config.startHourStr) || 9,
    endHour: parseInt(config.endHourStr) || 17,
    lunchDuration: parseInt(config.lunchStr) || 45,
    shortBreakDuration: parseInt(config.breakStr) || 10,
  })
  generated.date = config.date
  plan.value = generated
  showExportConfirm.value = false
}

function exportToCalendar() {
  if (!plan.value) return

  const slots: PlannedTaskSlot[] = plan.value.slots
    .filter((s: TimeSlot) => s.type === 'task' && s.task)
    .map((s: TimeSlot) => ({
      taskId: s.task!.id,
      date: plan.value!.date,
      startTime: s.start,
      endTime: s.end,
    }))

  store.exportPlanToCalendar(slots)
  showExportConfirm.value = true

  setTimeout(() => {
    showExportConfirm.value = false
  }, 3000)
}

function formatDate(d: string) {
  const locale = t.value.calendar.subtitle === 'View your tasks by date' ? 'en-US' : 'fr-FR'
  return new Date(d).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })
}
</script>

<style scoped>
.planner {
  display: flex;
  flex-direction: column;
  gap: var(--s-6);
}

.planner__config {
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--r-lg);
  padding: var(--s-5);
  display: flex;
  flex-direction: column;
  gap: var(--s-4);
}

.planner__config-title {
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--c-text);
}

.planner__config-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: var(--s-3);
}

.planner__label {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--c-text-muted);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.planner__task-select {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.planner__task-options {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 240px;
  overflow-y: auto;
  background: var(--c-surface-2);
  border: 1px solid var(--c-border);
  border-radius: var(--r-sm);
  padding: var(--s-1);
}

.planner__task-opt {
  display: flex;
  align-items: center;
  gap: var(--s-2);
  padding: var(--s-2) var(--s-3);
  border-radius: calc(var(--r-sm) - 2px);
  cursor: pointer;
  transition: background var(--t-fast);
}

.planner__task-opt:hover {
  background: var(--c-surface-3);
}

.planner__checkbox {
  accent-color: var(--c-accent);
  width: 14px;
  height: 14px;
  cursor: pointer;
}

.planner__task-opt-title {
  flex: 1;
  font-size: 0.88rem;
  color: var(--c-text);
}

.planner__no-tasks {
  text-align: center;
  padding: var(--s-4);
  font-size: 0.88rem;
  color: var(--c-text-muted);
}

.planner__config-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--s-2);
  border-top: 1px solid var(--c-border);
}

.planner__summary {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--c-text-muted);
}

.planner__result {
  display: flex;
  flex-direction: column;
  gap: var(--s-4);
  animation: fadeIn 0.35s both;
}

.planner__result-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--s-3);
  flex-wrap: wrap;
}

.planner__result-title {
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--c-text);
  text-transform: capitalize;
}

.planner__result-stats {
  display: flex;
  align-items: center;
  gap: var(--s-2);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--c-text-muted);
  margin-top: var(--s-1);
  flex-wrap: wrap;
}

.planner__dot-sep {
  color: var(--c-border-hover);
}

.planner__result-actions {
  display: flex;
  gap: var(--s-2);
  flex-wrap: wrap;
}

.planner__timeline {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.planner__export-confirm {
  display: flex;
  align-items: center;
  gap: var(--s-2);
  padding: var(--s-3) var(--s-4);
  background: var(--c-success-dim);
  border: 1px solid var(--c-success);
  border-radius: var(--r-md);
  color: var(--c-success);
  font-size: 0.85rem;
  animation: fadeIn 0.3s both;
}

@media (max-width: 640px) {
  .planner__result-header {
    flex-direction: column;
  }
}
</style>
