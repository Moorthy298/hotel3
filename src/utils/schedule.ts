import { restaurantConfig } from '../config/restaurantConfig'
import type { DayOfWeek, MenuScheduleWindow } from '../types'
import { format24hTo12h } from './format'

const DAY_KEYS: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

function toMinutesOfDay(time24: string): number {
  const [h, m] = time24.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export function isScheduleActiveAt(schedule: MenuScheduleWindow, date: Date = new Date()): boolean {
  if (!schedule.isActive) return false
  const currentDay = DAY_KEYS[date.getDay()]
  if (!schedule.days.includes(currentDay)) return false

  const nowMinutes = date.getHours() * 60 + date.getMinutes()
  const start = toMinutesOfDay(schedule.startTime)
  const end = toMinutesOfDay(schedule.endTime)

  if (end < start) {
    return nowMinutes >= start || nowMinutes <= end
  }
  return nowMinutes >= start && nowMinutes <= end
}

export function getActiveMenuSchedule(
  schedules: MenuScheduleWindow[] = restaurantConfig.menuSchedules,
  date: Date = new Date(),
): MenuScheduleWindow | null {
  return schedules.find((window) => isScheduleActiveAt(window, date)) ?? null
}

export function formatScheduleWindow(schedule: MenuScheduleWindow): string {
  return `${format24hTo12h(schedule.startTime)} – ${format24hTo12h(schedule.endTime)}`
}

export function getNextMenuSchedule(
  schedules: MenuScheduleWindow[] = restaurantConfig.menuSchedules,
  date: Date = new Date(),
): MenuScheduleWindow | null {
  const nowMinutes = date.getHours() * 60 + date.getMinutes()
  const upcoming = schedules
    .filter((s) => s.isActive && toMinutesOfDay(s.startTime) > nowMinutes)
    .sort((a, b) => toMinutesOfDay(a.startTime) - toMinutesOfDay(b.startTime))
  return upcoming[0] ?? schedules[0] ?? null
}
