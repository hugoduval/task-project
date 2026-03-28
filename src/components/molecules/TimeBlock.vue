<template>
  <div :class="['time-block', `time-block--${slot.type}`]">
    <div class="time-block__time">
      <span>{{ slot.start }}</span>
      <div class="time-block__line" />
      <span>{{ slot.end }}</span>
    </div>
    <div class="time-block__content">
      <template v-if="slot.type === 'task' && slot.task">
        <div class="time-block__task-header">
          <PriorityBadge :priority="slot.task.priority" />
          <DurationDisplay :minutes="slot.task.estimatedMinutes" />
        </div>
        <h4 class="time-block__title">{{ slot.task.title }}</h4>
        <p v-if="slot.task.description" class="time-block__desc">{{ slot.task.description }}</p>
        <div v-if="slot.task.tags.length" class="time-block__tags">
          <TagChip v-for="tag in slot.task.tags" :key="tag" :tag="tag" />
        </div>
      </template>
      <template v-else>
        <span class="time-block__label">
          <svg v-if="slot.type === 'break'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>
          </svg>
          <svg v-else-if="slot.type === 'lunch'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>
          </svg>
          {{ slot.label }}
        </span>
        <DurationDisplay :minutes="durationOf(slot)" />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TimeSlot } from '@/composables/useDayPlanner'
import PriorityBadge from '@/components/atoms/PriorityBadge.vue'
import DurationDisplay from '@/components/atoms/DurationDisplay.vue'
import TagChip from '@/components/atoms/TagChip.vue'

defineProps<{ slot: TimeSlot }>()

function durationOf(s: TimeSlot): number {
  const [sh, sm] = s.start.split(':').map(Number)
  const [eh, em] = s.end.split(':').map(Number)
  return (eh! * 60 + em!) - (sh! * 60 + sm!)
}
</script>

<style scoped>
.time-block {
  display: grid;
  grid-template-columns: 80px 1fr;
  gap: var(--s-3);
  padding: var(--s-3) var(--s-4);
  border-radius: var(--r-md);
  border: 1px solid var(--c-border);
  background: var(--c-surface);
  animation: fadeIn 0.3s both;
  transition: border-color var(--t-fast);
}

.time-block--task {
  border-left: 3px solid var(--c-accent);
}
.time-block--break, .time-block--buffer {
  border-left: 3px solid var(--c-border);
  opacity: 0.7;
}
.time-block--lunch {
  border-left: 3px solid var(--c-success);
}

.time-block__time {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--c-text-muted);
}
.time-block__line {
  flex: 1;
  width: 1px;
  background: var(--c-border);
  min-height: 8px;
}

.time-block__content {
  display: flex;
  flex-direction: column;
  gap: var(--s-1);
}

.time-block__task-header {
  display: flex;
  align-items: center;
  gap: var(--s-2);
}

.time-block__title {
  font-family: var(--font-display);
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--c-text);
}

.time-block__desc {
  font-size: 0.82rem;
  color: var(--c-text-muted);
  line-height: 1.5;
}

.time-block__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s-1);
}

.time-block__label {
  display: flex;
  align-items: center;
  gap: var(--s-1);
  font-size: 0.85rem;
  color: var(--c-text-muted);
  font-style: italic;
}
</style>