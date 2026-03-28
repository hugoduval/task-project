<template>
  <span class="tag-chip">
    {{ tag }}
    <button v-if="removable" class="tag-chip__remove" @click.stop="emit('remove', tag)">×</button>
  </span>
</template>

<script setup lang="ts">
defineProps<{ tag: string; removable?: boolean }>()
const emit = defineEmits<{ remove: [tag: string] }>()
</script>

<style scoped>
.tag-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--s-1);
  padding: 2px var(--s-2);
  background: var(--c-surface-3);
  border: 1px solid var(--c-border);
  border-radius: 999px;
  font-size: 0.75rem;
  font-family: var(--font-mono);
  color: var(--c-text-muted);
}

.tag-chip__remove {
  color: var(--c-text-subtle);
  font-size: 1rem;
  line-height: 1;
  transition: color var(--t-fast);
}
.tag-chip__remove:hover { color: var(--c-danger); }
</style>