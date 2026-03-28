import { ref, computed } from 'vue'
import { useTaskStore } from '@/stores/task.store'
import type { Task } from '@/stores/task.store'

export interface TaskNotification {
  id: string
  taskId: string
  taskTitle: string
  dueDate: string
  daysUntilDue: number
  type: 'urgent' | 'upcoming' | 'overdue'
  read: boolean
  createdAt: string
}

const STORAGE_KEY = 'taskflow:notifications'

interface StoredData {
  notifications: TaskNotification[]
  settings: NotificationSettings
}

export interface NotificationSettings {
  enabled: boolean
  daysBefore: number // Jours avant échéance pour notifier
  showOverdue: boolean
}

const DEFAULT_SETTINGS: NotificationSettings = {
  enabled: true,
  daysBefore: 3,
  showOverdue: true,
}

function loadData(): StoredData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw)
      return {
        notifications: data.notifications || [],
        settings: { ...DEFAULT_SETTINGS, ...data.settings },
      }
    }
  } catch {}
  return { notifications: [], settings: DEFAULT_SETTINGS }
}

function saveData(notifications: TaskNotification[], settings: NotificationSettings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ notifications, settings }))
}

export function useNotifications() {
  const store = useTaskStore()
  const data = loadData()

  const notifications = ref<TaskNotification[]>(data.notifications)
  const settings = ref<NotificationSettings>(data.settings)

  function persist() {
    saveData(notifications.value, settings.value)
  }

  const unreadCount = computed(() => notifications.value.filter((n) => !n.read).length)

  const sortedNotifications = computed(() =>
    [...notifications.value].sort((a, b) => {
      if (a.type === 'overdue' && b.type !== 'overdue') return -1
      if (b.type === 'overdue' && a.type !== 'overdue') return 1
      return a.daysUntilDue - b.daysUntilDue
    }),
  )

  function generateNotifications() {
    if (!settings.value.enabled) {
      notifications.value = []
      persist()
      return
    }

    const today = new Date().toISOString().slice(0, 10)
    const newNotifications: TaskNotification[] = []

    for (const task of store.pendingTasks) {
      if (!task.dueDate) continue

      const dueDate = new Date(task.dueDate)
      const todayDate = new Date(today)
      const diffTime = dueDate.getTime() - todayDate.getTime()
      const daysUntilDue = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

      const existing = notifications.value.find((n) => n.taskId === task.id)

      if (daysUntilDue < 0 && settings.value.showOverdue) {
        if (!existing || existing.type !== 'overdue') {
          newNotifications.push({
            id: `notif-${task.id}-overdue`,
            taskId: task.id,
            taskTitle: task.title,
            dueDate: task.dueDate,
            daysUntilDue,
            type: 'overdue',
            read: existing?.read ?? false,
            createdAt: new Date().toISOString(),
          })
        }
      } else if (daysUntilDue >= 0 && daysUntilDue <= settings.value.daysBefore) {
        const type: 'urgent' | 'upcoming' = daysUntilDue <= 1 ? 'urgent' : 'upcoming'
        if (!existing || existing.type !== type) {
          newNotifications.push({
            id: `notif-${task.id}-${type}`,
            taskId: task.id,
            taskTitle: task.title,
            dueDate: task.dueDate,
            daysUntilDue,
            type,
            read: existing?.read ?? false,
            createdAt: new Date().toISOString(),
          })
        }
      }
    }

    // Merge with existing read notifications (keep them)
    const readOnes = notifications.value.filter((n) => n.read && !store.getTaskById(n.taskId))

    notifications.value = [
      ...newNotifications,
      ...notifications.value.filter((n) => n.read && store.getTaskById(n.taskId)),
    ]

    persist()
  }

  function markAsRead(id: string) {
    const notif = notifications.value.find((n) => n.id === id)
    if (notif) {
      notif.read = true
      persist()
    }
  }

  function markAllAsRead() {
    notifications.value.forEach((n) => (n.read = true))
    persist()
  }

  function dismiss(id: string) {
    notifications.value = notifications.value.filter((n) => n.id !== id)
    persist()
  }

  function dismissAll() {
    notifications.value = []
    persist()
  }

  function updateSettings(newSettings: Partial<NotificationSettings>) {
    settings.value = { ...settings.value, ...newSettings }
    persist()
    generateNotifications()
  }

  function getDaysLabel(days: number): string {
    if (days < 0) return `${Math.abs(days)} jour(s) en retard`
    if (days === 0) return "Aujourd'hui"
    if (days === 1) return 'Demain'
    return `Dans ${days} jour(s)`
  }

  // Generate notifications on init
  generateNotifications()

  // Regenerate when tasks change
  store.tasks

  return {
    notifications: sortedNotifications,
    unreadCount,
    settings,
    generateNotifications,
    markAsRead,
    markAllAsRead,
    dismiss,
    dismissAll,
    updateSettings,
    getDaysLabel,
  }
}
