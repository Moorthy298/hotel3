import { useEffect, useState } from 'react'
import { resolveCurrentMealSchedule, type ActiveMealResolution } from '../utils/restaurantClock'

/**
 * Automatically resolves the active IST meal schedule and refreshes periodically
 * so meal windows transition automatically without manual customer switching.
 */
export function useActiveMealSchedule(refreshIntervalMs = 30_000): ActiveMealResolution {
  const [resolution, setResolution] = useState<ActiveMealResolution>(() =>
    resolveCurrentMealSchedule(),
  )

  useEffect(() => {
    const sync = () => setResolution(resolveCurrentMealSchedule())
    sync()
    const timer = window.setInterval(sync, refreshIntervalMs)
    return () => window.clearInterval(timer)
  }, [refreshIntervalMs])

  return resolution
}
