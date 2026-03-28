<template>
  <div class="modal-overlay" @click.self="emit('close')">
    <div class="modal" v-if="task">
      <header class="modal__header">
        <h2 class="modal__title">{{ task.title }}</h2>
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
      </header>

      <div class="modal__body">
        <div class="modal__meta">
          <PriorityBadge :priority="task.priority" />
          <StatusBadge :status="task.status" />
          <DurationDisplay :minutes="task.estimatedMinutes" />
        </div>

        <p v-if="task.description" class="modal__desc">{{ task.description }}</p>

        <div v-if="task.dueDate" class="modal__info">
          <span class="modal__info-label">{{ t.task.dueDate }}</span>
          <span class="modal__info-value">{{ formatDate(task.dueDate) }}</span>
        </div>

        <div v-if="task.tags.length" class="modal__tags">
          <TagChip v-for="tag in task.tags" :key="tag" :tag="tag" />
        </div>

        <div class="modal__info">
          <span class="modal__info-label">{{ t.task.created }}</span>
          <span class="modal__info-value">{{ formatDate(task.createdAt) }}</span>
        </div>
      </div>

      <footer class="modal__footer">
        <AppButton variant="ghost" @click="emit('close')">{{ t.modal.close }}</AppButton>
        <AppButton variant="primary" @click="emit('edit', task.id)">
          <template #icon>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </template>
          {{ t.common.edit }}
        </AppButton>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from '@/i18n'
import type { Task } from '@/stores/task.store'
import AppButton from '@/components/atoms/AppButton.vue'
import PriorityBadge from '@/components/atoms/PriorityBadge.vue'
import StatusBadge from '@/components/atoms/StatusBadge.vue'
import DurationDisplay from '@/components/atoms/DurationDisplay.vue'
import TagChip from '@/components/atoms/TagChip.vue'

defineProps<{ task: Task | null }>()

const emit = defineEmits<{
  edit: [id: string]
  close: []
}>()

const { t } = useI18n()

function formatDate(d: string) {
  const locale = t.value.calendar.subtitle === 'View your tasks by date' ? 'en-US' : 'fr-FR'
  return new Date(d).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s both;
}

.modal {
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--r-xl);
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  animation: fadeIn 0.3s both;
}

.modal__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--s-4);
  padding: var(--s-5);
  border-bottom: 1px solid var(--c-border);
}

.modal__title {
  font-family: var(--font-display);
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--c-text);
}

.modal__body {
  padding: var(--s-5);
  display: flex;
  flex-direction: column;
  gap: var(--s-4);
}

.modal__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s-2);
}

.modal__desc {
  font-size: 0.9rem;
  color: var(--c-text-muted);
  line-height: 1.6;
}

.modal__info {
  display: flex;
  align-items: center;
  gap: var(--s-2);
}

.modal__info-label {
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--c-text-subtle);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.modal__info-value {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  color: var(--c-text);
}

.modal__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s-1);
}

.modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--s-2);
  padding: var(--s-4) var(--s-5);
  border-top: 1px solid var(--c-border);
}
</style>
