import {
  mealSchedules,
  RESTAURANT_TIMEZONE,
  type MealScheduleEntry,
} from '../data/mealSchedules'

const MOCK_TIME_STORAGE_KEY = 'temple_city_mock_time'

function parseTimeToMinutes(time24: string): number | null {
  const match = time24.trim().match(/^(\d{1,2}):(\d{2})$/)
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null
  return hours * 60 + minutes
}

function getMockTimeOverride(): string | null {
  if (typeof window === 'undefined') return null
  try {
    const params = new URLSearchParams(window.location.search)
    const paramVal = params.get('mockTime')
    if (paramVal && parseTimeToMinutes(paramVal) !== null) {
      return paramVal
    }
    const stored = window.sessionStorage.getItem(MOCK_TIME_STORAGE_KEY)
    if (stored && parseTimeToMinutes(stored) !== null) {
      return stored
    }
  } catch {
    return null
  }
  return null
}

/**
 * Returns current hours & minutes in Asia/Kolkata (IST).
 */
export function getRestaurantKolkataMinutes(
  overrideTime24?: string | null,
  date: Date = new Date(),
): { totalMinutes: number; formattedIstTime: string; isMockTime: boolean } {
  const effectiveOverride = overrideTime24 ?? getMockTimeOverride()
  if (effectiveOverride) {
    const mins = parseTimeToMinutes(effectiveOverride)
    if (mins !== null) {
      const h = Math.floor(mins / 60)
      const m = mins % 60
      const period = h >= 12 ? 'PM' : 'AM'
      const h12 = h % 12 === 0 ? 12 : h % 12
      return {
        totalMinutes: mins,
        formattedIstTime: `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period} IST`,
        isMockTime: true,
      }
    }
  }

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: RESTAURANT_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date)

  const hourPart = Number(parts.find((p) => p.type === 'hour')?.value ?? '0')
  const minutePart = Number(parts.find((p) => p.type === 'minute')?.value ?? '0')
  const normalizedHour = hourPart === 24 ? 0 : hourPart
  const totalMinutes = normalizedHour * 60 + minutePart

  const formattedIstTime = new Intl.DateTimeFormat('en-IN', {
    timeZone: RESTAURANT_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date)

  return {
    totalMinutes,
    formattedIstTime: `${formattedIstTime.toUpperCase()} IST`,
    isMockTime: false,
  }
}

function isMinuteWithinSchedule(minutes: number, entry: MealScheduleEntry): boolean {
  const start = parseTimeToMinutes(entry.startTime) ?? 0
  const end = parseTimeToMinutes(entry.endTime) ?? 0

  if (end < start) {
    return minutes >= start || minutes < end
  }
  return minutes >= start && minutes < end
}

export interface ActiveMealResolution {
  currentSchedule: MealScheduleEntry
  nextOpenSchedule: MealScheduleEntry | null
  formattedIstTime: string
  isMockTime: boolean
}

export function resolveCurrentMealSchedule(
  overrideTime24?: string | null,
  date: Date = new Date(),
): ActiveMealResolution {
  const { totalMinutes, formattedIstTime, isMockTime } = getRestaurantKolkataMinutes(
    overrideTime24,
    date,
  )

  const matched =
    mealSchedules.find((entry) => isMinuteWithinSchedule(totalMinutes, entry)) ??
    mealSchedules[mealSchedules.length - 1]

  const openSchedules = mealSchedules.filter((entry) => entry.status === 'open')
  const nextOpen =
    openSchedules.find((entry) => (parseTimeToMinutes(entry.startTime) ?? 0) > totalMinutes) ??
    openSchedules[0] ??
    null

  return {
    currentSchedule: matched,
    nextOpenSchedule: nextOpen,
    formattedIstTime,
    isMockTime,
  }
}
