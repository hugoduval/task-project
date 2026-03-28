<template>
  <span :class="['priority-badge', `priority-badge--${priority}`]">
    <span class="priority-badge__dot" />
    {{ t.priority[priority] }}
  </span>
</template>

<script setup lang="ts">
import { useI18n } from '@/i18n'
import type { Priority } from '@/stores/task.store'

defineProps<{ priority: Priority }>()

const { t } = useI18n()
</script>

<style scoped>
.priority-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--s-1);
  padding: 2px var(--s-2);
  border-radius: 999px;
  font-size: 0.75rem;
  font-family: var(--font-mono);
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.priority-badge__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.priority-badge--low {
  color: var(--c-priority-low);
  background: var(--c-info-dim);
}
.priority-badge--medium {
  color: var(--c-priority-medium);
  background: var(--c-accent-glow);
}
.priority-badge--high {
  color: var(--c-priority-high);
  background: var(--c-danger-dim);
}
</style>
