<template>
  <MainLayout>
    <div class="calendar-view">
      <header class="calendar-view__header">
        <h1 class="calendar-view__title">{{ t.calendar.title }}</h1>
        <p class="calendar-view__subtitle">{{ t.calendar.subtitle }}</p>
      </header>

      <CalendarGrid
        :tasks="store.tasks"
        :selected-date="selectedDate"
        @select-date="selectedDate = $event"
        @view-task="openTask"
      />

      <TaskFormModal
        v-if="showForm"
        :task="editingTask"
        :initial-date="selectedDate || undefined"
        @submit="handleFormSubmit"
        @close="closeForm"
      />
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useTaskStore } from '@/stores/task.store'
import { useI18n } from '@/i18n'
import MainLayout from '@/templates/MainLayout.vue'
import CalendarGrid from '@/components/organisms/CalendarGrid.vue'
import TaskFormModal from '@/components/molecules/TaskFormModal.vue'
import type { Task } from '@/stores/task.store'

const store = useTaskStore()
const { t } = useI18n()

const selectedDate = ref('')
const showForm = ref(false)
const editingTask = ref<Task | null>(null)

function openTask(id: string) {
  editingTask.value = store.getTaskById(id) ?? null
  showForm.value = true
}

function handleFormSubmit() {
  showForm.value = false
  editingTask.value = null
}

function closeForm() {
  showForm.value = false
  editingTask.value = null
}
</script>

<style scoped>
.calendar-view {
  max-width: 900px;
  margin: 0 auto;
}

.calendar-view__header {
  margin-bottom: var(--s-6);
}

.calendar-view__title {
  font-family: var(--font-display);
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--c-text);
  margin-bottom: var(--s-1);
}

.calendar-view__subtitle {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  color: var(--c-text-muted);
}
</style>
