<template>
  <span :class="['status-badge', `status-badge--${status}`]">
    {{ t.status[status] }}
  </span>
</template>

<script setup lang="ts">
import { useI18n } from '@/i18n'
import type { TaskStatus } from '@/stores/task.store'

defineProps<{ status: TaskStatus }>()

const { t } = useI18n()
</script>

<style scoped>
.status-badge {
  display: inline-block;
  padding: 2px var(--s-2);
  border-radius: var(--r-sm);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.03em;
}

.status-badge--todo {
  background: var(--c-surface-3);
  color: var(--c-text-muted);
}
.status-badge--in-progress {
  background: var(--c-info-dim);
  color: var(--c-info);
}
.status-badge--done {
  background: var(--c-success-dim);
  color: var(--c-success);
}
</style>
