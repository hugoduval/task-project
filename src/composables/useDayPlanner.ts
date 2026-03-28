import type { Task } from '../stores/task.store'

export interface TimeSlot {
  start: string // "09:00"
  end: string // "10:30"
  type: 'task' | 'break' | 'lunch' | 'buffer'
  task?: Task
  label?: string
}

export interface PlannedDay {
  date: string
  slots: TimeSlot[]
  totalWorkMinutes: number
  totalBreakMinutes: number
  startHour: number
  endHour: number
}

function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h! * 60 + m!
}

/**
 * Generates a realistic work day plan from a list of tasks.
 * Inserts short breaks every ~90min and a lunch break at noon.
 */
export function generateDayPlan(
  tasks: Task[],
  options: {
    startHour?: number // default 9
    endHour?: number // default 17
    lunchDuration?: number // default 45
    shortBreakDuration?: number // default 10
    bufferBetweenTasks?: number // default 5
  } = {},
): PlannedDay {
  const {
    startHour = 9,
    endHour = 17,
    lunchDuration = 45,
    shortBreakDuration = 10,
    bufferBetweenTasks = 5,
  } = options

  const slots: TimeSlot[] = []
  let cursor = startHour * 60 // in minutes from midnight
  const endMinutes = endHour * 60
  const lunchStart = 12 * 60
  let lunchInserted = false
  let minutesSinceBreak = 0
  let totalWorkMinutes = 0
  let totalBreakMinutes = 0

  const sortedTasks = [...tasks].sort((a, b) => {
    const p: any = { high: 0, medium: 1, low: 2 }
    return p[a.priority] - p[b.priority]
  })

  for (const task of sortedTasks) {
    if (cursor >= endMinutes) break

    // Lunch break at noon (only once)
    if (!lunchInserted && cursor < lunchStart && cursor + task.estimatedMinutes > lunchStart) {
      // Finish before lunch
    }
    if (!lunchInserted && cursor >= lunchStart - 5) {
      const lunchEnd = cursor + lunchDuration
      slots.push({
        start: minutesToTime(cursor),
        end: minutesToTime(lunchEnd),
        type: 'lunch',
        label: 'Déjeuner',
      })
      totalBreakMinutes += lunchDuration
      cursor = lunchEnd
      lunchInserted = true
      minutesSinceBreak = 0
    }

    // Short break every ~90 min of work
    if (minutesSinceBreak >= 90 && cursor < endMinutes - shortBreakDuration) {
      const breakEnd = cursor + shortBreakDuration
      slots.push({
        start: minutesToTime(cursor),
        end: minutesToTime(breakEnd),
        type: 'break',
        label: 'Pause courte',
      })
      totalBreakMinutes += shortBreakDuration
      cursor = breakEnd
      minutesSinceBreak = 0
    }

    const taskEnd = cursor + task.estimatedMinutes
    if (taskEnd > endMinutes) break

    slots.push({
      start: minutesToTime(cursor),
      end: minutesToTime(taskEnd),
      type: 'task',
      task,
    })
    totalWorkMinutes += task.estimatedMinutes
    cursor = taskEnd
    minutesSinceBreak += task.estimatedMinutes

    // Buffer between tasks
    if (bufferBetweenTasks > 0 && cursor + bufferBetweenTasks < endMinutes) {
      cursor += bufferBetweenTasks
    }
  }

  return {
    date: new Date().toISOString().slice(0, 10),
    slots,
    totalWorkMinutes,
    totalBreakMinutes,
    startHour,
    endHour,
  }
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}min`
  if (m === 0) return `${h}h`
  return `${h}h${String(m).padStart(2, '0')}`
}
