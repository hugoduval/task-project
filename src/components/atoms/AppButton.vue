<template>
  <button
    :class="[
      'app-btn',
      `app-btn--${variant}`,
      `app-btn--${size}`,
      { 'app-btn--icon-only': iconOnly },
    ]"
    :disabled="disabled"
    v-bind="$attrs"
  >
    <span v-if="$slots.icon" class="app-btn__icon">
      <slot name="icon" />
    </span>
    <span v-if="!iconOnly" class="app-btn__label">
      <slot />
    </span>
  </button>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
    size?: 'sm' | 'md' | 'lg'
    iconOnly?: boolean
    disabled?: boolean
  }>(),
  {
    variant: 'secondary',
    size: 'md',
    iconOnly: false,
    disabled: false,
  },
)
</script>

<style scoped>
.app-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--s-2);
  font-family: var(--font-body);
  font-weight: 500;
  border-radius: var(--r-sm);
  transition: all var(--t-fast);
  white-space: nowrap;
}

.app-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Sizes */
.app-btn--sm {
  font-size: 0.8rem;
  padding: var(--s-1) var(--s-2);
  min-height: 28px;
}
.app-btn--md {
  font-size: 0.88rem;
  padding: var(--s-2) var(--s-3);
  min-height: 34px;
}
.app-btn--lg {
  font-size: 0.95rem;
  padding: var(--s-3) var(--s-5);
  min-height: 42px;
}

.app-btn--icon-only.app-btn--sm {
  padding: var(--s-1);
  width: 28px;
  height: 28px;
}
.app-btn--icon-only.app-btn--md {
  padding: var(--s-2);
  width: 34px;
  height: 34px;
}
.app-btn--icon-only.app-btn--lg {
  padding: var(--s-2);
  width: 42px;
  height: 42px;
}

/* Variants */
.app-btn--primary {
  background: var(--c-accent);
  color: #0f1117;
}
.app-btn--primary:hover:not(:disabled) {
  background: var(--c-accent-dim);
  box-shadow: var(--shadow-accent);
}

.app-btn--secondary {
  background: var(--c-surface-2);
  color: var(--c-text);
  border: 1px solid var(--c-border);
}
.app-btn--secondary:hover:not(:disabled) {
  background: var(--c-surface-3);
  border-color: var(--c-border-hover);
}

.app-btn--ghost {
  background: transparent;
  color: var(--c-text-muted);
}
.app-btn--ghost:hover:not(:disabled) {
  background: var(--c-surface-2);
  color: var(--c-text);
}

.app-btn--danger {
  background: var(--c-danger);
  color: white;
}
.app-btn--danger:hover:not(:disabled) {
  background: #c94e4e;
}

.app-btn__icon {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
