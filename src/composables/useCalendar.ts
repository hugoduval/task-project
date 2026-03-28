import { ref, computed } from 'vue'
import { useI18n } from '@/i18n'

export interface CalendarDay {
  date: string // YYYY-MM-DD
  day: number
  month: number
  year: number
  isCurrentMonth: boolean
  isToday: boolean
  isWeekend: boolean
}

export function useCalendar() {
  const { t } = useI18n()
  const today = new Date()
  const currentYear = ref(today.getFullYear())
  const currentMonth = ref(today.getMonth()) // 0-indexed

  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  const locale = computed(() =>
    t.value.calendar.subtitle === 'View your tasks by date' ? 'en-US' : 'fr-FR',
  )

  const monthLabel = computed(() => {
    return new Date(currentYear.value, currentMonth.value, 1).toLocaleDateString(locale.value, {
      month: 'long',
      year: 'numeric',
    })
  })

  const calendarDays = computed<CalendarDay[]>(() => {
    const year = currentYear.value
    const month = currentMonth.value
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)

    // Monday-first week: adjust getDay() (0=Sun → 6, 1=Mon → 0, ...)
    let startDow = firstDay.getDay() - 1
    if (startDow < 0) startDow = 6

    const days: CalendarDay[] = []

    // Padding from previous month
    for (let i = startDow - 1; i >= 0; i--) {
      const d = new Date(year, month, -i)
      days.push(makeDay(d, false))
    }

    // Current month
    for (let d = 1; d <= lastDay.getDate(); d++) {
      days.push(makeDay(new Date(year, month, d), true))
    }

    // Padding to next month
    const remaining = 42 - days.length
    for (let i = 1; i <= remaining; i++) {
      days.push(makeDay(new Date(year, month + 1, i), false))
    }

    return days
  })

  function makeDay(d: Date, isCurrentMonth: boolean): CalendarDay {
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    return {
      date: dateStr,
      day: d.getDate(),
      month: d.getMonth(),
      year: d.getFullYear(),
      isCurrentMonth,
      isToday: dateStr === todayStr,
      isWeekend: d.getDay() === 0 || d.getDay() === 6,
    }
  }

  function prevMonth() {
    if (currentMonth.value === 0) {
      currentMonth.value = 11
      currentYear.value--
    } else {
      currentMonth.value--
    }
  }

  function nextMonth() {
    if (currentMonth.value === 11) {
      currentMonth.value = 0
      currentYear.value++
    } else {
      currentMonth.value++
    }
  }

  function goToToday() {
    currentMonth.value = today.getMonth()
    currentYear.value = today.getFullYear()
  }

  return {
    currentYear,
    currentMonth,
    monthLabel,
    calendarDays,
    todayStr,
    prevMonth,
    nextMonth,
    goToToday,
  }
}
