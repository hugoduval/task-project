import { ref, computed } from 'vue'
import { useTaskStore, type PlannedTaskSlot } from '@/stores/task.store'
import type { Task } from '@/stores/task.store'

export interface TaskTimeEntry {
  taskId: string
  plannedMinutes: number
  actualMinutes: number | null
  completedAt: string | null
}

const STORAGE_KEY = 'taskflow:time-entries'

function loadEntries(): TaskTimeEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveEntries(entries: TaskTimeEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

export function useDayRescheduler() {
  const store = useTaskStore()
  const timeEntries = ref<TaskTimeEntry[]>(loadEntries())

  function persist() {
    saveEntries(timeEntries.value)
  }

  function getEntry(taskId: string): TaskTimeEntry | undefined {
    return timeEntries.value.find((e) => e.taskId === taskId)
  }

  function logTime(taskId: string, actualMinutes: number) {
    const existing = timeEntries.value.find((e) => e.taskId === taskId)
    if (existing) {
      existing.actualMinutes = actualMinutes
      existing.completedAt = new Date().toISOString()
    } else {
      const task = store.getTaskById(taskId)
      timeEntries.value.push({
        taskId,
        plannedMinutes: task?.estimatedMinutes ?? 60,
        actualMinutes,
        completedAt: new Date().toISOString(),
      })
    }
    persist()
  }

  function getRemainingSlots(date: string): PlannedTaskSlot[] {
    const now = new Date()
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    const today = now.toISOString().slice(0, 10)

    if (date !== today) {
      return store.getPlannedSlotsByDate(date)
    }

    return store.getPlannedSlotsByDate(date).filter((slot) => slot.startTime > currentTime)
  }

  function getCompletedTasks(date: string): { taskId: string; actualMinutes: number | null }[] {
    const today = new Date().toISOString().slice(0, 10)
    if (date !== today) return []

    const now = new Date()
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

    return store
      .getPlannedSlotsByDate(date)
      .filter((slot) => slot.endTime <= currentTime)
      .map((slot) => {
        const entry = getEntry(slot.taskId)
        return {
          taskId: slot.taskId,
          actualMinutes: entry?.actualMinutes ?? null,
        }
      })
  }

  function calculateOvertime(date: string): number {
    const completed = getCompletedTasks(date)
    let overtime = 0

    for (const item of completed) {
      if (item.actualMinutes !== null) {
        const slot = store.getPlannedSlotsByDate(date).find((s) => s.taskId === item.taskId)
        if (slot) {
          const planned = store.getTaskById(slot.taskId)?.estimatedMinutes ?? 0
          const diff = item.actualMinutes - planned
          if (diff > 0) overtime += diff
        }
      }
    }

    return overtime
  }

  function rescheduleDay(
    date: string,
    options: {
      startHour?: number
      endHour?: number
      lunchDuration?: number
      shortBreakDuration?: number
      bufferBetweenTasks?: number
    } = {},
  ): { newSlots: PlannedTaskSlot[]; rescheduledTasks: Task[] } {
    const {
      startHour = 9,
      endHour = 17,
      lunchDuration = 45,
      shortBreakDuration = 10,
      bufferBetweenTasks = 5,
    } = options

    const remainingSlots = getRemainingSlots(date)
    const overtime = calculateOvertime(date)

    if (remainingSlots.length === 0) {
      return { newSlots: [], rescheduledTasks: [] }
    }

    const remainingTasks = remainingSlots
      .map((slot) => store.getTaskById(slot.taskId))
      .filter((t): t is Task => t !== undefined && t.status !== 'done')

    if (remainingTasks.length === 0) {
      return { newSlots: [], rescheduledTasks: [] }
    }

    const now = new Date()
    const today = now.toISOString().slice(0, 10)

    let newStartMinutes: number
    if (date === today) {
      newStartMinutes = now.getHours() * 60 + now.getMinutes() + 15
    } else {
      newStartMinutes = startHour * 60
    }

    const endMinutes = endHour * 60
    const lunchStart = 12 * 60
    let lunchInserted = false
    let minutesSinceBreak = 0
    const newSlots: PlannedTaskSlot[] = []

    const sortedTasks = [...remainingTasks].sort((a, b) => {
      const p: Record<string, number> = { high: 0, medium: 1, low: 2 }
      return (p[a.priority] ?? 1) - (p[b.priority] ?? 1)
    })

    for (const task of sortedTasks) {
      if (newStartMinutes >= endMinutes) break

      if (
        !lunchInserted &&
        newStartMinutes < lunchStart &&
        newStartMinutes + task.estimatedMinutes > lunchStart
      ) {
        // Will insert lunch before this task
      }
      if (!lunchInserted && newStartMinutes >= lunchStart - 5) {
        newStartMinutes += lunchDuration
        lunchInserted = true
        minutesSinceBreak = 0
      }

      if (minutesSinceBreak >= 90 && newStartMinutes < endMinutes - shortBreakDuration) {
        newStartMinutes += shortBreakDuration
        minutesSinceBreak = 0
      }

      const adjustedMinutes =
        task.estimatedMinutes + (overtime > 0 ? Math.ceil(overtime / remainingTasks.length) : 0)
      const taskEnd = newStartMinutes + adjustedMinutes

      if (taskEnd > endMinutes) {
        newSlots.push({
          taskId: task.id,
          date,
          startTime: minutesToTime(newStartMinutes),
          endTime: minutesToTime(endMinutes),
        })
        break
      }

      newSlots.push({
        taskId: task.id,
        date,
        startTime: minutesToTime(newStartMinutes),
        endTime: minutesToTime(taskEnd),
      })

      newStartMinutes = taskEnd + bufferBetweenTasks
      minutesSinceBreak += adjustedMinutes
    }

    return {
      newSlots,
      rescheduledTasks: sortedTasks,
    }
  }

  function applyReschedule(date: string, newSlots: PlannedTaskSlot[]) {
    store.clearPlannedSlotsForDate(date)
    for (const slot of newSlots) {
      store.exportPlanToCalendar([slot])
    }
    const existing = store.plannedSlots.filter((s) => s.date !== date)
    store.plannedSlots.length = 0
    store.plannedSlots.push(...existing)
  }

  function clearEntries(taskId?: string) {
    if (taskId) {
      timeEntries.value = timeEntries.value.filter((e) => e.taskId !== taskId)
    } else {
      timeEntries.value = []
    }
    persist()
  }

  function clearEntriesForDate(date: string) {
    const taskIds = store.getPlannedSlotsByDate(date).map((s) => s.taskId)
    timeEntries.value = timeEntries.value.filter((e) => !taskIds.includes(e.taskId))
    persist()
  }

  return {
    timeEntries,
    getEntry,
    logTime,
    getRemainingSlots,
    getCompletedTasks,
    calculateOvertime,
    rescheduleDay,
    applyReschedule,
    clearEntries,
    clearEntriesForDate,
  }
}

function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}
