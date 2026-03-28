<template>
  <MainLayout>
    <div class="tasks-view">
      <header class="tasks-view__header">
        <div>
          <h1 class="tasks-view__title">{{ t.tasks.title }}</h1>
          <p class="tasks-view__subtitle">
            {{
              t.tasks.subtitle
                .replace('{count}', String(store.tasks.length))
                .replace('{pending}', String(store.pendingTasks.length))
            }}
          </p>
        </div>
        <AppButton variant="primary" @click="openCreate">
          <template #icon>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </template>
          {{ t.tasks.newTask }}
        </AppButton>
      </header>

      <TaskList
        :tasks="store.tasks"
        @create="openCreate"
        @view="openViewModal"
        @edit="openEditModal"
        @delete="confirmDelete"
        @toggle="store.toggleTaskStatus"
      />
    </div>

    <TaskFormModal
      v-if="showForm"
      :task="editingTask"
      @submit="handleFormSubmit"
      @close="closeForm"
    />

    <TaskDetailModal
      v-if="viewingTask"
      :task="viewingTask"
      @edit="openEditModal"
      @close="viewingTask = null"
    />

    <ConfirmDialog
      v-if="deletingTaskId"
      :title="t.dialog.deleteTitle"
      :message="t.dialog.deleteMessage"
      :confirm-label="t.dialog.confirm"
      danger
      @confirm="handleDelete"
      @cancel="deletingTaskId = null"
    />
  </MainLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useTaskStore } from '@/stores/task.store'
import { useI18n } from '@/i18n'
import MainLayout from '@/templates/MainLayout.vue'
import TaskList from '@/components/organisms/TaskList.vue'
import TaskFormModal from '@/components/molecules/TaskFormModal.vue'
import TaskDetailModal from '@/components/molecules/TaskDetailModal.vue'
import ConfirmDialog from '@/components/molecules/ConfirmDialog.vue'
import AppButton from '@/components/atoms/AppButton.vue'
import type { Task } from '@/stores/task.store'

const store = useTaskStore()
const { t } = useI18n()

const showForm = ref(false)
const editingTask = ref<Task | null>(null)
const viewingTask = ref<Task | null>(null)
const deletingTaskId = ref<string | null>(null)

function openCreate() {
  editingTask.value = null
  showForm.value = true
}

function openViewModal(id: string) {
  viewingTask.value = store.getTaskById(id) ?? null
}

function openEditModal(id: string) {
  editingTask.value = store.getTaskById(id) ?? null
  showForm.value = true
  viewingTask.value = null
}

function confirmDelete(id: string) {
  deletingTaskId.value = id
}

function handleDelete() {
  if (deletingTaskId.value) {
    store.deleteTask(deletingTaskId.value)
    deletingTaskId.value = null
  }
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
.tasks-view {
  max-width: 1200px;
  margin: 0 auto;
}

.tasks-view__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--s-4);
  margin-bottom: var(--s-6);
}

.tasks-view__title {
  font-family: var(--font-display);
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--c-text);
  margin-bottom: var(--s-1);
}

.tasks-view__subtitle {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  color: var(--c-text-muted);
}
</style>
