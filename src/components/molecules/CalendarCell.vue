<template>
  <div
    :class="[
      'cal-cell',
      { 'cal-cell--other-month': !day.isCurrentMonth },
      { 'cal-cell--today': day.isToday },
      { 'cal-cell--weekend': day.isWeekend },
      { 'cal-cell--has-tasks': tasks.length > 0 },
      { 'cal-cell--selected': selected },
    ]"
    @click="emit('select', day.date)"
  >
    <span class="cal-cell__number">{{ day.day }}</span>

    <div v-if="tasks.length" class="cal-cell__tasks">
      <div
        v-for="task in visibleTasks"
        :key="task.id"
        class="cal-cell__task"
        :class="{ 'cal-cell__task--planned': hasPlannedSlot(task.id) }"
      >
        <span :class="['cal-cell__dot', `cal-cell__dot--${task.priority}`]" />
        <span class="cal-cell__task-title">{{ task.title }}</span>
        <span v-if="hasPlannedSlot(task.id)" class="cal-cell__task-time">
          {{ getTaskSlot(task.id)?.startTime }}
        </span>
      </div>
      <span v-if="extraCount > 0" class="cal-cell__extra">+{{ extraCount }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTaskStore } from '@/stores/task.store'
import type { CalendarDay } from '@/composables/useCalendar'
import type { Task } from '@/stores/task.store'

const props = defineProps<{
  day: CalendarDay
  tasks: Task[]
  selected?: boolean
}>()

const emit = defineEmits<{ select: [date: string] }>()

const store = useTaskStore()

const MAX_VISIBLE = 2
const visibleTasks = computed(() => props.tasks.slice(0, MAX_VISIBLE))
const extraCount = computed(() => Math.max(0, props.tasks.length - MAX_VISIBLE))

function hasPlannedSlot(taskId: string): boolean {
  return !!store.getTaskPlannedSlot(taskId)
}

function getTaskSlot(taskId: string) {
  return store.getTaskPlannedSlot(taskId)
}
</script>

<style scoped>
.cal-cell {
  min-height: 80px;
  padding: var(--s-2);
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--r-sm);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: var(--s-1);
  transition:
    background var(--t-fast),
    border-color var(--t-fast);
}

.cal-cell:hover {
  background: var(--c-surface-2);
  border-color: var(--c-border-hover);
}

.cal-cell--other-month {
  opacity: 0.3;
}
.cal-cell--weekend {
  background: rgba(255, 255, 255, 0.01);
}

.cal-cell--today .cal-cell__number {
  background: var(--c-accent);
  color: var(--c-bg);
  border-radius: 50%;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cal-cell--selected {
  border-color: var(--c-accent);
  background: var(--c-accent-glow);
}

.cal-cell__number {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--c-text-muted);
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cal-cell__tasks {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cal-cell__task {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 4px;
  border-radius: 3px;
  font-size: 0.7rem;
  overflow: hidden;
  background: var(--c-surface-2);
}

.cal-cell__task--planned {
  background: var(--c-accent-glow);
  border: 1px solid rgba(232, 160, 48, 0.3);
}

.cal-cell__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}
.cal-cell__dot--low {
  background: var(--c-priority-low);
}
.cal-cell__dot--medium {
  background: var(--c-priority-medium);
}
.cal-cell__dot--high {
  background: var(--c-priority-high);
}

.cal-cell__task-title {
  flex: 1;
  color: var(--c-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cal-cell__task-time {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--c-accent);
  flex-shrink: 0;
}

.cal-cell__extra {
  font-size: 0.65rem;
  font-family: var(--font-mono);
  color: var(--c-text-subtle);
  padding: 2px 4px;
}
</style>
