import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type Priority = 'low' | 'medium' | 'high'
export type TaskStatus = 'todo' | 'in-progress' | 'done'

export interface Task {
  id: string
  title: string
  description: string
  priority: Priority
  status: TaskStatus
  estimatedMinutes: number
  dueDate: string | null // ISO date string YYYY-MM-DD
  tags: string[]
  createdAt: string
  updatedAt: string
}

export interface WorkDay {
  date: string // ISO date string YYYY-MM-DD
  taskIds: string[]
  startHour: number
  endHour: number
  breakMinutes: number
  generatedAt: string
}

export interface PlannedTaskSlot {
  taskId: string
  date: string
  startTime: string // "09:00"
  endTime: string // "10:30"
}

function generateId(): string {
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

const STORAGE_KEY = 'taskflow:tasks'
const WORKDAYS_KEY = 'taskflow:workdays'
const PLANNED_SLOTS_KEY = 'taskflow:planned-slots'

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function loadWorkDays(): WorkDay[] {
  try {
    const raw = localStorage.getItem(WORKDAYS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function loadPlannedSlots(): PlannedTaskSlot[] {
  try {
    const raw = localStorage.getItem(PLANNED_SLOTS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export const useTaskStore = defineStore('task', () => {
  const tasks = ref<Task[]>(loadTasks())
  const workDays = ref<WorkDay[]>(loadWorkDays())
  const plannedSlots = ref<PlannedTaskSlot[]>(loadPlannedSlots())

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks.value))
  }
  function persistWorkDays() {
    localStorage.setItem(WORKDAYS_KEY, JSON.stringify(workDays.value))
  }
  function persistPlannedSlots() {
    localStorage.setItem(PLANNED_SLOTS_KEY, JSON.stringify(plannedSlots.value))
  }

  // --- Getters ---
  const todoTasks = computed(() => tasks.value.filter((t) => t.status === 'todo'))
  const inProgressTasks = computed(() => tasks.value.filter((t) => t.status === 'in-progress'))
  const doneTasks = computed(() => tasks.value.filter((t) => t.status === 'done'))
  const pendingTasks = computed(() => tasks.value.filter((t) => t.status !== 'done'))

  function getTaskById(id: string): Task | undefined {
    return tasks.value.find((t) => t.id === id)
  }

  function getTasksByDate(date: string): Task[] {
    return tasks.value.filter((t) => t.dueDate === date)
  }

  function getWorkDayByDate(date: string): WorkDay | undefined {
    return workDays.value.find((w) => w.date === date)
  }

  function getPlannedSlotsByDate(date: string): PlannedTaskSlot[] {
    return plannedSlots.value.filter((s) => s.date === date)
  }

  function getTaskPlannedSlot(taskId: string): PlannedTaskSlot | undefined {
    return plannedSlots.value.find((s) => s.taskId === taskId)
  }

  // --- Actions ---
  function addTask(payload: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
    const now = new Date().toISOString()
    const task: Task = {
      ...payload,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    }
    tasks.value.unshift(task)
    persist()
    return task
  }

  function updateTask(id: string, payload: Partial<Omit<Task, 'id' | 'createdAt'>>): void {
    const idx = tasks.value.findIndex((t) => t.id === id)
    if (idx === -1) return
    const current = tasks.value[idx]
    if (!current) return
    tasks.value[idx] = {
      id: current.id,
      title: payload.title ?? current.title,
      description: payload.description ?? current.description,
      priority: payload.priority ?? current.priority,
      status: payload.status ?? current.status,
      estimatedMinutes: payload.estimatedMinutes ?? current.estimatedMinutes,
      dueDate: payload.dueDate !== undefined ? payload.dueDate : current.dueDate,
      tags: payload.tags ?? current.tags,
      createdAt: current.createdAt,
      updatedAt: new Date().toISOString(),
    }
    persist()
  }

  function deleteTask(id: string): void {
    tasks.value = tasks.value.filter((t) => t.id !== id)
    // Remove from work days too
    workDays.value = workDays.value.map((wd) => ({
      ...wd,
      taskIds: wd.taskIds.filter((tid) => tid !== id),
    }))
    persist()
    persistWorkDays()
  }

  function toggleTaskStatus(id: string): void {
    const task = getTaskById(id)
    if (!task) return
    const next: TaskStatus =
      task.status === 'done' ? 'todo' : task.status === 'todo' ? 'in-progress' : 'done'
    updateTask(id, { status: next })
  }

  function saveWorkDay(workDay: WorkDay): void {
    const idx = workDays.value.findIndex((w) => w.date === workDay.date)
    if (idx !== -1) {
      workDays.value[idx] = workDay
    } else {
      workDays.value.push(workDay)
    }
    persistWorkDays()
  }

  function exportPlanToCalendar(slots: PlannedTaskSlot[]): void {
    // Remove existing slots for these dates
    const dates = [...new Set(slots.map((s) => s.date))]
    plannedSlots.value = plannedSlots.value.filter((s) => !dates.includes(s.date))

    // Add new slots
    plannedSlots.value.push(...slots)

    // Also update task due dates
    for (const slot of slots) {
      updateTask(slot.taskId, { dueDate: slot.date })
    }

    persistPlannedSlots()
  }

  function clearPlannedSlotsForDate(date: string): void {
    plannedSlots.value = plannedSlots.value.filter((s) => s.date !== date)
    persistPlannedSlots()
  }

  return {
    tasks,
    workDays,
    plannedSlots,
    todoTasks,
    inProgressTasks,
    doneTasks,
    pendingTasks,
    getTaskById,
    getTasksByDate,
    getWorkDayByDate,
    getPlannedSlotsByDate,
    getTaskPlannedSlot,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    saveWorkDay,
    exportPlanToCalendar,
    clearPlannedSlotsForDate,
  }
})
