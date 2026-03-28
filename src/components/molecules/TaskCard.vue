<template>
  <article
    :class="['task-card', `task-card--${task.status}`, { 'task-card--overdue': isOverdue }]"
    @click="emit('view', task.id)"
  >
    <div :class="['task-card__bar', `task-card__bar--${task.priority}`]" />

    <div class="task-card__body">
      <header class="task-card__header">
        <h3 class="task-card__title">{{ task.title }}</h3>
        <button
          class="task-card__check"
          :title="task.status === 'done' ? t.common.markUndone : t.common.markDone"
          @click.stop="emit('toggle', task.id)"
        >
          <svg
            v-if="task.status === 'done'"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <span v-else class="task-card__check-empty" />
        </button>
      </header>

      <p v-if="task.description" class="task-card__desc">{{ task.description }}</p>

      <div class="task-card__meta">
        <PriorityBadge :priority="task.priority" />
        <StatusBadge :status="task.status" />
        <DurationDisplay :minutes="task.estimatedMinutes" />
      </div>

      <div v-if="task.tags.length" class="task-card__tags">
        <TagChip v-for="tag in task.tags" :key="tag" :tag="tag" />
      </div>

      <footer class="task-card__footer">
        <span
          v-if="task.dueDate"
          :class="['task-card__due', { 'task-card__due--overdue': isOverdue }]"
        >
          <svg
            width="11"
            height="11"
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
          {{ formatDate(task.dueDate) }}
        </span>
        <div class="task-card__actions">
          <AppButton
            variant="ghost"
            size="sm"
            icon-only
            :title="t.common.edit"
            @click.stop="emit('edit', task.id)"
          >
            <template #icon>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </template>
          </AppButton>
          <AppButton
            variant="ghost"
            size="sm"
            icon-only
            :title="t.common.delete"
            @click.stop="emit('delete', task.id)"
          >
            <template #icon>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14H6L5 6" />
                <path d="M10 11v6" />
                <path d="M14 11v6" />
                <path d="M9 6V4h6v2" />
              </svg>
            </template>
          </AppButton>
        </div>
      </footer>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '@/i18n'
import type { Task } from '@/stores/task.store'
import PriorityBadge from '@/components/atoms/PriorityBadge.vue'
import StatusBadge from '@/components/atoms/StatusBadge.vue'
import DurationDisplay from '@/components/atoms/DurationDisplay.vue'
import TagChip from '@/components/atoms/TagChip.vue'
import AppButton from '@/components/atoms/AppButton.vue'

const props = defineProps<{ task: Task }>()
const emit = defineEmits<{
  view: [id: string]
  edit: [id: string]
  delete: [id: string]
  toggle: [id: string]
}>()

const { t } = useI18n()

const isOverdue = computed(() => {
  if (!props.task.dueDate || props.task.status === 'done') return false
  return props.task.dueDate < new Date().toISOString().slice(0, 10)
})

function formatDate(d: string) {
  const locale = t.value.calendar.subtitle === 'View your tasks by date' ? 'en-US' : 'fr-FR'
  return new Date(d).toLocaleDateString(locale, { day: 'numeric', month: 'short' })
}
</script>

<style scoped>
.task-card {
  position: relative;
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--r-lg);
  overflow: hidden;
  cursor: pointer;
  transition:
    border-color var(--t-base),
    box-shadow var(--t-base),
    transform var(--t-base);
  animation: fadeIn 0.3s both;
}

.task-card:hover {
  border-color: var(--c-border-hover);
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.task-card--done {
  opacity: 0.65;
}
.task-card--overdue {
  border-color: var(--c-danger);
}

.task-card__bar {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  width: 3px;
}
.task-card__bar--low {
  background: var(--c-priority-low);
}
.task-card__bar--medium {
  background: var(--c-priority-medium);
}
.task-card__bar--high {
  background: var(--c-priority-high);
}

.task-card__body {
  padding: var(--s-4) var(--s-4) var(--s-3) calc(var(--s-4) + 3px);
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.task-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--s-2);
}

.task-card__title {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.4;
  color: var(--c-text);
}

.task-card--done .task-card__title {
  text-decoration: line-through;
  color: var(--c-text-muted);
}

.task-card__check {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid var(--c-border);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--t-fast);
  color: var(--c-success);
}
.task-card__check:hover {
  border-color: var(--c-success);
  background: var(--c-success-dim);
}
.task-card--done .task-card__check {
  background: var(--c-success-dim);
  border-color: var(--c-success);
}
.task-card__check-empty {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--c-text-subtle);
  transition: background var(--t-fast);
}
.task-card__check:hover .task-card__check-empty {
  background: var(--c-success);
}

.task-card__desc {
  font-size: 0.85rem;
  color: var(--c-text-muted);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.task-card__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s-2);
}

.task-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s-1);
}

.task-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--s-1);
  border-top: 1px solid var(--c-border);
  margin-top: var(--s-1);
}

.task-card__due {
  display: flex;
  align-items: center;
  gap: var(--s-1);
  font-size: 0.75rem;
  font-family: var(--font-mono);
  color: var(--c-text-muted);
}
.task-card__due--overdue {
  color: var(--c-danger);
}

.task-card__actions {
  display: flex;
  gap: var(--s-1);
  opacity: 0;
  transition: opacity var(--t-fast);
}
.task-card:hover .task-card__actions {
  opacity: 1;
}
</style>
