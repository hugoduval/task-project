<template>
  <div class="notif-container">
    <button class="notif-bell" @click="togglePanel" :class="{ active: isOpen }">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
      <span v-if="unreadCount > 0" class="notif-badge">{{
        unreadCount > 9 ? '9+' : unreadCount
      }}</span>
    </button>

    <Transition name="slide">
      <div v-if="isOpen" class="notif-panel" ref="panelRef">
        <header class="notif-header">
          <h3 class="notif-title">{{ t.notifications.title }}</h3>
          <button class="notif-close" @click="isOpen = false">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        <div class="notif-body">
          <div v-if="notifications.length === 0" class="notif-empty">
            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <p>{{ t.notifications.empty }}</p>
          </div>

          <div v-else class="notif-list">
            <div
              v-for="notif in notifications"
              :key="notif.id"
              :class="[
                'notif-item',
                `notif-item--${notif.type}`,
                { 'notif-item--read': notif.read },
              ]"
              @click="handleNotifClick(notif)"
            >
              <div :class="['notif-icon', `notif-icon--${notif.type}`]">
                <svg
                  v-if="notif.type === 'overdue'"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <svg
                  v-else-if="notif.type === 'urgent'"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path
                    d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
                  />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <svg
                  v-else
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>

              <div class="notif-content">
                <p class="notif-text">{{ notif.taskTitle }}</p>
                <p class="notif-meta">{{ getDaysLabel(notif.daysUntilDue) }}</p>
              </div>

              <button class="notif-dismiss" @click.stop="dismiss(notif.id)">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <footer class="notif-footer">
          <button class="notif-settings-btn" @click="showSettings = !showSettings">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="12" r="3" />
              <path
                d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"
              />
            </svg>
            {{ t.notifications.settings }}
          </button>
          <button v-if="unreadCount > 0" class="notif-mark-all" @click="markAllAsRead">
            {{ t.notifications.markAllRead }}
          </button>
        </footer>

        <Transition name="fade">
          <div v-if="showSettings" class="notif-settings">
            <label class="notif-setting">
              <input
                type="checkbox"
                v-model="localSettings.enabled"
                @change="updateSettings({ enabled: localSettings.enabled })"
              />
              <span>{{ t.notifications.enable }}</span>
            </label>

            <label class="notif-setting">
              <span>{{ t.notifications.daysBefore }}</span>
              <input
                type="number"
                v-model.number="localSettings.daysBefore"
                min="1"
                max="14"
                @change="updateSettings({ daysBefore: localSettings.daysBefore })"
              />
            </label>

            <label class="notif-setting">
              <input
                type="checkbox"
                v-model="localSettings.showOverdue"
                @change="updateSettings({ showOverdue: localSettings.showOverdue })"
              />
              <span>{{ t.notifications.showOverdue }}</span>
            </label>
          </div>
        </Transition>
      </div>
    </Transition>

    <div v-if="isOpen" class="notif-overlay" @click="isOpen = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotifications, type TaskNotification } from '@/composables/useNotifications'
import { useI18n } from '@/i18n'

const router = useRouter()
const { t } = useI18n()
const {
  notifications,
  unreadCount,
  settings,
  markAsRead,
  markAllAsRead,
  dismiss,
  updateSettings,
  getDaysLabel,
} = useNotifications()

const isOpen = ref(false)
const showSettings = ref(false)

const localSettings = reactive({
  enabled: settings.value.enabled,
  daysBefore: settings.value.daysBefore,
  showOverdue: settings.value.showOverdue,
})

watch(
  settings,
  (newSettings) => {
    localSettings.enabled = newSettings.enabled
    localSettings.daysBefore = newSettings.daysBefore
    localSettings.showOverdue = newSettings.showOverdue
  },
  { deep: true },
)

function togglePanel() {
  isOpen.value = !isOpen.value
  if (!isOpen.value) {
    showSettings.value = false
  }
}

function handleNotifClick(notif: TaskNotification) {
  markAsRead(notif.id)
  router.push('/')
}

function handleClickOutside(e: MouseEvent) {
  const target = e.target as HTMLElement
  if (isOpen.value && !target.closest('.notif-panel') && !target.closest('.notif-bell')) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.notif-container {
  position: relative;
}

.notif-bell {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: var(--r-md);
  color: var(--c-text-muted);
  transition: all var(--t-fast);
}

.notif-bell:hover,
.notif-bell.active {
  background: var(--c-surface-2);
  color: var(--c-text);
}

.notif-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  background: var(--c-danger);
  color: white;
  font-size: 0.65rem;
  font-family: var(--font-mono);
  font-weight: 600;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notif-panel {
  position: fixed;
  top: 60px;
  right: var(--s-4);
  width: calc(100vw - var(--s-8));
  max-width: 380px;
  max-height: calc(100vh - 80px);
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  z-index: 1000;
  overflow: hidden;
}

.notif-overlay {
  position: fixed;
  inset: 0;
  z-index: 999;
}

.notif-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--s-3) var(--s-4);
  border-bottom: 1px solid var(--c-border);
  flex-shrink: 0;
}

.notif-title {
  font-family: var(--font-display);
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--c-text);
}

.notif-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: var(--r-sm);
  color: var(--c-text-muted);
  transition: all var(--t-fast);
}

.notif-close:hover {
  background: var(--c-surface-2);
  color: var(--c-text);
}

.notif-body {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
}

.notif-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s-3);
  padding: var(--s-8);
  color: var(--c-text-subtle);
  text-align: center;
}

.notif-empty p {
  font-size: 0.85rem;
  color: var(--c-text-muted);
}

.notif-list {
  display: flex;
  flex-direction: column;
}

.notif-item {
  display: flex;
  align-items: flex-start;
  gap: var(--s-3);
  padding: var(--s-3) var(--s-4);
  cursor: pointer;
  transition: background var(--t-fast);
  border-bottom: 1px solid var(--c-border);
}

.notif-item:last-child {
  border-bottom: none;
}

.notif-item:hover {
  background: var(--c-surface-2);
}

.notif-item--read {
  opacity: 0.6;
}

.notif-icon {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--c-surface-2);
}

.notif-icon--overdue {
  background: var(--c-danger-dim);
  color: var(--c-danger);
}

.notif-icon--urgent {
  background: var(--c-warning-dim);
  color: var(--c-warning);
}

.notif-icon--upcoming {
  background: var(--c-info-dim);
  color: var(--c-info);
}

.notif-content {
  flex: 1;
  min-width: 0;
}

.notif-text {
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--c-text);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.notif-meta {
  font-size: 0.75rem;
  font-family: var(--font-mono);
  color: var(--c-text-muted);
  margin-top: 4px;
}

.notif-dismiss {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: var(--r-sm);
  color: var(--c-text-subtle);
  opacity: 0;
  transition: all var(--t-fast);
}

.notif-item:hover .notif-dismiss {
  opacity: 1;
}

.notif-dismiss:hover {
  background: var(--c-surface-3);
  color: var(--c-text);
}

.notif-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--s-3) var(--s-4);
  border-top: 1px solid var(--c-border);
  flex-shrink: 0;
}

.notif-settings-btn {
  display: flex;
  align-items: center;
  gap: var(--s-2);
  font-size: 0.8rem;
  color: var(--c-text-muted);
  transition: color var(--t-fast);
}

.notif-settings-btn:hover {
  color: var(--c-text);
}

.notif-mark-all {
  font-size: 0.75rem;
  color: var(--c-accent);
  transition: color var(--t-fast);
}

.notif-mark-all:hover {
  color: var(--c-accent-dim);
}

.notif-settings {
  padding: var(--s-3) var(--s-4);
  background: var(--c-surface-2);
  border-top: 1px solid var(--c-border);
  display: flex;
  flex-direction: column;
  gap: var(--s-3);
}

.notif-setting {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-2);
  font-size: 0.85rem;
  color: var(--c-text);
}

.notif-setting input[type='checkbox'] {
  width: 18px;
  height: 18px;
  accent-color: var(--c-accent);
  cursor: pointer;
}

.notif-setting input[type='number'] {
  width: 56px;
  padding: var(--s-1) var(--s-2);
  background: var(--c-surface-3);
  border: 1px solid var(--c-border);
  border-radius: var(--r-sm);
  color: var(--c-text);
  font-family: var(--font-mono);
  font-size: 0.85rem;
  text-align: center;
}

.notif-setting input[type='number']:focus {
  border-color: var(--c-accent);
  outline: none;
}

@media (max-width: 480px) {
  .notif-panel {
    top: 0;
    right: 0;
    left: 0;
    width: 100vw;
    max-width: 100%;
    max-height: 100vh;
    border-radius: 0;
    border: none;
  }
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.2s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
