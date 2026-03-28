<template>
  <div class="task-list">
    <!-- Filters bar -->
    <div class="task-list__filters">
      <div class="task-list__search">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input v-model="search" class="task-list__search-input" :placeholder="t.filters.search" />
      </div>
      <div class="task-list__filter-group">
        <button
          v-for="f in statusFilters"
          :key="f.value"
          :class="['task-list__filter-btn', { active: activeStatus === f.value }]"
          @click="activeStatus = f.value"
        >
          {{ f.label }}
          <span class="task-list__filter-count">{{ f.count }}</span>
        </button>
      </div>
      <AppSelect v-model="sortBy" :options="sortOptions" :label="t.filters.sortBy" />
    </div>

    <!-- Empty state -->
    <div v-if="filtered.length === 0" class="task-list__empty">
      <svg
        width="40"
        height="40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
      <p>{{ search ? t.tasks.noResults : t.tasks.empty }}</p>
      <AppButton v-if="!search" variant="primary" size="sm" @click="emit('create')">{{
        t.tasks.createTask
      }}</AppButton>
    </div>

    <!-- Task grid -->
    <div v-else class="task-list__grid">
      <TaskCard
        v-for="task in filtered"
        :key="task.id"
        :task="task"
        @view="emit('view', $event)"
        @edit="emit('edit', $event)"
        @delete="emit('delete', $event)"
        @toggle="emit('toggle', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from '@/i18n'
import type { Task } from '@/stores/task.store'
import TaskCard from '@/components/molecules/TaskCard.vue'
import AppButton from '@/components/atoms/AppButton.vue'
import AppSelect from '@/components/atoms/AppSelect.vue'

const props = defineProps<{ tasks: Task[] }>()
const emit = defineEmits<{
  create: []
  view: [id: string]
  edit: [id: string]
  delete: [id: string]
  toggle: [id: string]
}>()

const { t } = useI18n()

const search = ref('')
const activeStatus = ref<string>('all')
const sortBy = ref('createdAt')

const statusFilters = computed(() => [
  { value: 'all', label: t.value.filters.all, count: props.tasks.length },
  {
    value: 'todo',
    label: t.value.status.todo,
    count: props.tasks.filter((t) => t.status === 'todo').length,
  },
  {
    value: 'in-progress',
    label: t.value.status['in-progress'],
    count: props.tasks.filter((t) => t.status === 'in-progress').length,
  },
  {
    value: 'done',
    label: t.value.status.done,
    count: props.tasks.filter((t) => t.status === 'done').length,
  },
])

const sortOptions = computed(() => [
  { value: 'createdAt', label: t.value.filters.createdAt },
  { value: 'dueDate', label: t.value.filters.dueDate },
  { value: 'priority', label: t.value.filters.priority },
  { value: 'title', label: t.value.filters.title },
])

const priorityOrder = { high: 0, medium: 1, low: 2 }

const filtered = computed(() => {
  let list = props.tasks

  if (activeStatus.value !== 'all') {
    list = list.filter((t) => t.status === activeStatus.value)
  }
  if (search.value) {
    const q = search.value.toLowerCase()
    list = list.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q)),
    )
  }

  return [...list].sort((a, b) => {
    switch (sortBy.value) {
      case 'priority':
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      case 'dueDate': {
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return a.dueDate.localeCompare(b.dueDate)
      }
      case 'title':
        return a.title.localeCompare(b.title)
      default:
        return b.createdAt.localeCompare(a.createdAt)
    }
  })
})
</script>

<style scoped>
.task-list {
  display: flex;
  flex-direction: column;
  gap: var(--s-4);
}

.task-list__filters {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  flex-wrap: wrap;
}

.task-list__search {
  display: flex;
  align-items: center;
  gap: var(--s-2);
  background: var(--c-surface-2);
  border: 1px solid var(--c-border);
  border-radius: var(--r-sm);
  padding: var(--s-2) var(--s-3);
  flex: 1;
  min-width: 180px;
  color: var(--c-text-muted);
  transition: border-color var(--t-fast);
}
.task-list__search:focus-within {
  border-color: var(--c-accent);
}

.task-list__search-input {
  background: none;
  border: none;
  outline: none;
  color: var(--c-text);
  width: 100%;
  font-size: 0.9rem;
}
.task-list__search-input::placeholder {
  color: var(--c-text-subtle);
}

.task-list__filter-group {
  display: flex;
  gap: 2px;
  background: var(--c-surface-2);
  border: 1px solid var(--c-border);
  border-radius: var(--r-sm);
  padding: 2px;
}

.task-list__filter-btn {
  padding: var(--s-1) var(--s-3);
  border-radius: calc(var(--r-sm) - 2px);
  font-size: 0.82rem;
  color: var(--c-text-muted);
  display: flex;
  align-items: center;
  gap: var(--s-1);
  transition: all var(--t-fast);
}
.task-list__filter-btn:hover {
  color: var(--c-text);
  background: var(--c-surface-3);
}
.task-list__filter-btn.active {
  background: var(--c-surface-3);
  color: var(--c-text);
}

.task-list__filter-count {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--c-text-subtle);
  background: var(--c-bg);
  padding: 0 5px;
  border-radius: 999px;
}

.task-list__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: var(--s-4);
}

.task-list__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s-4);
  padding: var(--s-12) var(--s-6);
  color: var(--c-text-subtle);
  text-align: center;
}
.task-list__empty p {
  font-size: 0.9rem;
  color: var(--c-text-muted);
}
</style>
