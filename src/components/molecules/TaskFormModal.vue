<template>
  <div class="modal-overlay" @click.self="emit('close')">
    <div class="modal">
      <header class="modal__header">
        <h2 class="modal__title">{{ task ? t.modal.editTask : t.modal.newTask }}</h2>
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

      <form class="modal__body" @submit.prevent="handleSubmit">
        <AppInput
          v-model="form.title"
          :label="t.task.title"
          :placeholder="t.task.titlePlaceholder"
          :error="errors.title"
          @blur="updatePrediction"
        />
        <AppInput
          v-model="form.description"
          :label="t.task.description"
          :placeholder="t.task.descPlaceholder"
          multiline
          :rows="3"
          @blur="updatePrediction"
        />

        <div class="form__row">
          <AppSelect
            v-model="form.priority"
            :label="t.task.priority"
            :options="[
              { value: 'low', label: t.priority.low },
              { value: 'medium', label: t.priority.medium },
              { value: 'high', label: t.priority.high },
            ]"
          />
          <AppSelect
            v-model="form.status"
            :label="t.task.status"
            :options="[
              { value: 'todo', label: t.status.todo },
              { value: 'in-progress', label: t.status['in-progress'] },
              { value: 'done', label: t.status.done },
            ]"
          />
        </div>

        <div class="form__duration">
          <div class="form__row">
            <AppInput
              v-model="form.estimatedMinutesStr"
              type="number"
              :label="t.task.duration"
              placeholder="60"
            />
            <AppInput v-model="form.dueDate" type="date" :label="t.task.dueDate" />
          </div>

          <div v-if="showPrediction && !task" class="form__prediction">
            <div class="form__prediction-header">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <span class="form__prediction-title">{{ t.prediction.title }}</span>
              <span
                :class="[
                  'form__prediction-confidence',
                  `form__prediction-confidence--${prediction?.confidence}`,
                ]"
              >
                {{ confidenceLabels[prediction?.confidence ?? 'low'] }}
              </span>
            </div>

            <div class="form__prediction-result">
              <span class="form__prediction-time">{{
                formatDuration(prediction?.estimatedMinutes ?? 60)
              }}</span>
              <AppButton v-if="prediction" variant="ghost" size="sm" @click="applyPrediction">{{
                t.prediction.apply
              }}</AppButton>
            </div>

            <div
              v-if="prediction && getExplanation(prediction)"
              class="form__prediction-explanation"
            >
              <span class="form__prediction-reason">{{ getExplanation(prediction) }}</span>
            </div>
          </div>
        </div>

        <div class="form__field">
          <span class="form__label">{{ t.task.tags }}</span>
          <div class="form__tags">
            <TagChip v-for="tag in form.tags" :key="tag" :tag="tag" removable @remove="removeTag" />
            <input
              v-model="newTag"
              class="form__tag-input"
              :placeholder="t.task.addTag"
              @keydown.enter.prevent="addTag"
              @keydown.comma.prevent="addTag"
              @blur="updatePrediction"
            />
          </div>
        </div>

        <footer class="modal__footer">
          <AppButton variant="ghost" type="button" @click="emit('close')">{{
            t.modal.cancel
          }}</AppButton>
          <AppButton variant="primary" type="submit">{{
            task ? t.modal.update : t.modal.create
          }}</AppButton>
        </footer>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, watch, onMounted, computed } from 'vue'
import { useTaskStore } from '@/stores/task.store'
import { useTimePrediction, type PredictionResult } from '@/composables/useTimePrediction'
import { useI18n } from '@/i18n'
import AppInput from '@/components/atoms/AppInput.vue'
import AppSelect from '@/components/atoms/AppSelect.vue'
import AppButton from '@/components/atoms/AppButton.vue'
import TagChip from '@/components/atoms/TagChip.vue'
import type { Task, Priority, TaskStatus } from '@/stores/task.store'

const props = defineProps<{
  task?: Task | null
  initialDate?: string
}>()

const emit = defineEmits<{
  submit: []
  close: []
}>()

const store = useTaskStore()
const { predict, getExplanation } = useTimePrediction()
const { t } = useI18n()

const form = reactive({
  title: props.task?.title ?? '',
  description: props.task?.description ?? '',
  priority: (props.task?.priority ?? 'medium') as Priority,
  status: (props.task?.status ?? 'todo') as TaskStatus,
  estimatedMinutesStr: String(props.task?.estimatedMinutes ?? 60),
  dueDate: props.task?.dueDate ?? props.initialDate ?? '',
  tags: [...(props.task?.tags ?? [])],
})

const errors = reactive({ title: '' })
const newTag = ref('')
const showPrediction = ref(false)
const prediction = ref<PredictionResult | null>(null)

const confidenceLabels = computed(() => ({
  high: t.value.prediction.confidence.high,
  medium: t.value.prediction.confidence.medium,
  low: t.value.prediction.confidence.low,
}))

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} min`
  if (m === 0) return `${h}h`
  return `${h}h ${m}min`
}

function updatePrediction() {
  if (props.task) return

  const title = form.title.trim()
  if (title.length < 3) {
    showPrediction.value = false
    return
  }

  prediction.value = predict(title, form.description, form.tags)
  showPrediction.value = true
}

function applyPrediction() {
  if (prediction.value) {
    form.estimatedMinutesStr = String(prediction.value.estimatedMinutes)
  }
}

function addTag() {
  const t = newTag.value.trim().replace(/,+$/, '')
  if (t && !form.tags.includes(t)) form.tags.push(t)
  newTag.value = ''
  updatePrediction()
}

function removeTag(tag: string) {
  form.tags = form.tags.filter((t) => t !== tag)
  updatePrediction()
}

function handleSubmit() {
  errors.title = ''
  if (!form.title.trim()) {
    errors.title = t.value.task.title + ' required'
    return
  }

  const data = {
    title: form.title.trim(),
    description: form.description.trim(),
    priority: form.priority,
    status: form.status,
    estimatedMinutes: Math.max(5, parseInt(form.estimatedMinutesStr) || 60),
    dueDate: form.dueDate || null,
    tags: form.tags,
  }

  if (props.task?.id) {
    store.updateTask(props.task.id, data)
  } else {
    store.addTask(data)
  }

  emit('submit')
}

watch(
  () => form.title,
  (newTitle) => {
    if (newTitle.length >= 3) {
      updatePrediction()
    }
  },
)

onMounted(() => {
  if (!props.task && form.title.length >= 3) {
    updatePrediction()
  }
})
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
  max-width: 520px;
  max-height: 90vh;
  overflow-y: auto;
  animation: fadeIn 0.3s both;
}

.modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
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

.form__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--s-3);
}

.form__field {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.form__label {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--c-text-muted);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.form__tags {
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

.form__tag-input {
  background: transparent;
  border: none;
  outline: none;
  color: var(--c-text);
  font-size: 0.85rem;
  min-width: 80px;
}
.form__tag-input::placeholder {
  color: var(--c-text-subtle);
}

.form__duration {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.form__prediction {
  background: var(--c-surface-2);
  border: 1px solid var(--c-accent);
  border-radius: var(--r-md);
  padding: var(--s-3);
  animation: fadeIn 0.3s both;
}

.form__prediction-header {
  display: flex;
  align-items: center;
  gap: var(--s-2);
  margin-bottom: var(--s-2);
  color: var(--c-accent);
}

.form__prediction-title {
  font-size: 0.8rem;
  font-weight: 500;
  flex: 1;
}

.form__prediction-confidence {
  font-size: 0.7rem;
  font-family: var(--font-mono);
  padding: 2px 6px;
  border-radius: 4px;
}

.form__prediction-confidence--high {
  background: var(--c-success-dim);
  color: var(--c-success);
}

.form__prediction-confidence--medium {
  background: var(--c-warning-dim);
  color: var(--c-warning);
}

.form__prediction-confidence--low {
  background: var(--c-info-dim);
  color: var(--c-info);
}

.form__prediction-result {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-3);
}

.form__prediction-time {
  font-family: var(--font-mono);
  font-size: 1.4rem;
  font-weight: 600;
  color: var(--c-text);
}

.form__prediction-explanation {
  margin-top: var(--s-2);
  padding-top: var(--s-2);
  border-top: 1px solid var(--c-border);
}

.form__prediction-reason {
  font-size: 0.75rem;
  color: var(--c-text-muted);
  line-height: 1.5;
}

.modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--s-2);
  padding-top: var(--s-2);
  border-top: 1px solid var(--c-border);
  margin-top: var(--s-2);
}
</style>
