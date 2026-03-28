<template>
  <form class="task-form" @submit.prevent="handleSubmit">
    <AppInput v-model="form.title" label="Titre" placeholder="Nom de la tâche…" :error="errors.title" />
    <AppInput v-model="form.description" label="Description" placeholder="Détails optionnels…" multiline :rows="3" />

    <div class="task-form__row">
      <AppSelect
        v-model="form.priority"
        label="Priorité"
        :options="[
          { value: 'low', label: '🔵 Faible' },
          { value: 'medium', label: '🟡 Moyen' },
          { value: 'high', label: '🔴 Urgent' }
        ]"
      />
      <AppSelect
        v-model="form.status"
        label="Statut"
        :options="[
          { value: 'todo', label: 'À faire' },
          { value: 'in-progress', label: 'En cours' },
          { value: 'done', label: 'Terminé' }
        ]"
      />
    </div>

    <div class="task-form__row">
      <AppInput v-model="form.estimatedMinutesStr" type="number" label="Durée estimée (min)" placeholder="60" />
      <AppInput v-model="form.dueDate" type="date" label="Échéance" />
    </div>

    <!-- Tags -->
    <div class="task-form__field">
      <span class="task-form__label">Tags</span>
      <div class="task-form__tags">
        <TagChip
          v-for="tag in form.tags"
          :key="tag"
          :tag="tag"
          removable
          @remove="removeTag"
        />
        <div class="task-form__tag-input-wrap">
          <input
            v-model="newTag"
            class="task-form__tag-input"
            placeholder="+ ajouter un tag"
            @keydown.enter.prevent="addTag"
            @keydown.comma.prevent="addTag"
          />
        </div>
      </div>
    </div>

    <div class="task-form__actions">
      <AppButton variant="ghost" type="button" @click="emit('cancel')">Annuler</AppButton>
      <AppButton variant="primary" type="submit">{{ isEditing ? 'Mettre à jour' : 'Créer la tâche' }}</AppButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { Task, Priority, TaskStatus } from '@/stores/task.store'
import AppInput from '@/components/atoms/AppInput.vue'
import AppSelect from '@/components/atoms/AppSelect.vue'
import AppButton from '@/components/atoms/AppButton.vue'
import TagChip from '@/components/atoms/TagChip.vue'

const props = defineProps<{ initialData?: Partial<Task> }>()
const emit = defineEmits<{
  submit: [data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>]
  cancel: []
}>()

const isEditing = !!props.initialData?.id

const form = reactive({
  title: props.initialData?.title ?? '',
  description: props.initialData?.description ?? '',
  priority: (props.initialData?.priority ?? 'medium') as Priority,
  status: (props.initialData?.status ?? 'todo') as TaskStatus,
  estimatedMinutesStr: String(props.initialData?.estimatedMinutes ?? 60),
  dueDate: props.initialData?.dueDate ?? '',
  tags: [...(props.initialData?.tags ?? [])]
})

const errors = reactive({ title: '' })
const newTag = ref('')

function addTag() {
  const t = newTag.value.trim().replace(/,+$/, '')
  if (t && !form.tags.includes(t)) form.tags.push(t)
  newTag.value = ''
}

function removeTag(tag: string) {
  form.tags = form.tags.filter(t => t !== tag)
}

function handleSubmit() {
  errors.title = ''
  if (!form.title.trim()) {
    errors.title = 'Le titre est requis'
    return
  }
  emit('submit', {
    title: form.title.trim(),
    description: form.description.trim(),
    priority: form.priority,
    status: form.status,
    estimatedMinutes: Math.max(5, parseInt(form.estimatedMinutesStr) || 60),
    dueDate: form.dueDate || null,
    tags: form.tags
  })
}
</script>

<style scoped>
.task-form { display: flex; flex-direction: column; gap: var(--s-4); }

.task-form__row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--s-3); }

.task-form__field { display: flex; flex-direction: column; gap: var(--s-2); }

.task-form__label {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--c-text-muted);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.task-form__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s-2);
  align-items: center;
  padding: var(--s-2) var(--s-3);
  background: var(--c-surface-2);
  border: 1px solid var(--c-border);
  border-radius: var(--r-sm);
  min-height: 38px;
}

.task-form__tag-input {
  background: transparent;
  border: none;
  outline: none;
  color: var(--c-text);
  font-size: 0.85rem;
  min-width: 120px;
}
.task-form__tag-input::placeholder { color: var(--c-text-subtle); }

.task-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--s-2);
  padding-top: var(--s-2);
  border-top: 1px solid var(--c-border);
}
</style>