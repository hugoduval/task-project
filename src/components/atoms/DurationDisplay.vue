<template>
  <span class="duration">
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
    {{ formatted }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatDuration } from '@/composables/useDayPlanner'

const props = defineProps<{ minutes: number }>()
const formatted = computed(() => formatDuration(props.minutes))
</script>

<style scoped>
.duration {
  display: inline-flex;
  align-items: center;
  gap: var(--s-1);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--c-text-muted);
}
</style>