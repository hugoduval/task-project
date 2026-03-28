<template>
  <div class="layout">
    <aside class="layout__sidebar">
      <div class="layout__logo">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
        <span>{{ t.app.title }}</span>
      </div>

      <NotificationPanel />

      <nav class="layout__nav">
        <RouterLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="layout__nav-item"
        >
          <span v-html="item.icon" class="layout__nav-icon" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="layout__sidebar-footer">
        <div class="layout__locale">
          <button
            v-for="loc in LOCALES"
            :key="loc.code"
            :class="['layout__locale-btn', { active: locale === loc.code }]"
            @click="setLocale(loc.code)"
          >
            <span class="layout__locale-flag">{{ loc.flag }}</span>
            <span class="layout__locale-label">{{ loc.label }}</span>
          </button>
        </div>
        <span class="layout__version">{{ t.app.version }}</span>
      </div>
    </aside>

    <main class="layout__main">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '@/i18n'
import { LOCALES, type Locale } from '@/i18n/locales'
import NotificationPanel from '@/components/organisms/NotificationPanel.vue'

const { locale, t, setLocale } = useI18n()

const navItems = computed(() => [
  {
    path: '/',
    label: t.value.nav.tasks,
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  },
  {
    path: '/calendar',
    label: t.value.nav.calendar,
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  },
  {
    path: '/planner',
    label: t.value.nav.planner,
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  },
])
</script>

<style scoped>
.layout {
  display: flex;
  min-height: 100vh;
}

.layout__sidebar {
  width: var(--sidebar-w);
  background: var(--c-surface);
  border-right: 1px solid var(--c-border);
  display: flex;
  flex-direction: column;
  padding: var(--s-4);
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 100;
}

.layout__logo {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--c-accent);
  padding: var(--s-2) var(--s-3);
  margin-bottom: var(--s-4);
}

.layout__nav {
  display: flex;
  flex-direction: column;
  gap: var(--s-1);
  flex: 1;
}

.layout__nav-item {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  padding: var(--s-3) var(--s-4);
  border-radius: var(--r-md);
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--c-text-muted);
  transition: all var(--t-fast);
}

.layout__nav-item:hover {
  background: var(--c-surface-2);
  color: var(--c-text);
}

.layout__nav-item.router-link-active {
  background: var(--c-accent-glow);
  color: var(--c-accent);
}

.layout__nav-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.layout__sidebar-footer {
  display: flex;
  flex-direction: column;
  gap: var(--s-3);
  padding-top: var(--s-3);
  border-top: 1px solid var(--c-border);
  margin-top: auto;
}

.layout__locale {
  display: flex;
  gap: var(--s-1);
  background: var(--c-surface-2);
  border: 1px solid var(--c-border);
  border-radius: var(--r-sm);
  padding: 2px;
}

.layout__locale-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--s-1);
  padding: var(--s-1) var(--s-2);
  border-radius: calc(var(--r-sm) - 2px);
  font-size: 0.75rem;
  color: var(--c-text-muted);
  transition: all var(--t-fast);
}

.layout__locale-btn:hover {
  background: var(--c-surface-3);
  color: var(--c-text);
}

.layout__locale-btn.active {
  background: var(--c-surface-3);
  color: var(--c-accent);
}

.layout__locale-flag {
  font-size: 0.9rem;
}

.layout__locale-label {
  font-weight: 500;
}

.layout__version {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--c-text-subtle);
  text-align: center;
}

.layout__main {
  flex: 1;
  margin-left: var(--sidebar-w);
  padding: var(--s-8);
  max-width: calc(100vw - var(--sidebar-w));
}
</style>
