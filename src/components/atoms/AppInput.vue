<template>
  <div :class="['app-input', { 'app-input--error': error }]">
    <label v-if="label" :for="inputId" class="app-input__label">{{ label }}</label>
    <div class="app-input__wrapper">
      <span v-if="$slots.prefix" class="app-input__affix"><slot name="prefix" /></span>
      <textarea
        v-if="multiline"
        :id="inputId"
        :value="modelValue"
        :placeholder="placeholder"
        :rows="rows"
        class="app-input__field app-input__field--textarea"
        @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
      />
      <input
        v-else
        :id="inputId"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        class="app-input__field"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
    </div>
    <p v-if="error" class="app-input__error">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  modelValue: string | number
  label?: string
  placeholder?: string
  type?: string
  multiline?: boolean
  rows?: number
  error?: string
}>(), {
  type: 'text',
  rows: 3
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const inputId = computed(() => `input-${Math.random().toString(36).slice(2, 7)}`)
</script>

<style scoped>
.app-input { display: flex; flex-direction: column; gap: var(--s-1); }

.app-input__label {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--c-text-muted);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.app-input__wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.app-input__field {
  width: 100%;
  background: var(--c-surface-2);
  border: 1px solid var(--c-border);
  border-radius: var(--r-sm);
  padding: var(--s-2) var(--s-3);
  color: var(--c-text);
  outline: none;
  transition: border-color var(--t-fast), box-shadow var(--t-fast);
  resize: vertical;
}

.app-input__field::placeholder { color: var(--c-text-subtle); }

.app-input__field:focus {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 2px var(--c-accent-glow);
}

.app-input--error .app-input__field { border-color: var(--c-danger); }
.app-input__error { font-size: 0.78rem; color: var(--c-danger); }
</style>