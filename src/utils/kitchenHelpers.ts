import type { CustomerOrderItem, CustomerOrderRecord, CustomerOrderStatus } from '../types'
import type { AdminCategoryRecord, AdminFoodRecord } from './restaurantStore'

export type KitchenCategoryFilter =
  | 'All'
  | 'Veg'
  | 'Biryani'
  | 'Chicken'
  | 'Mutton'
  | 'Rice & Noodles'
  | 'Tandoori'
  | 'Other Items'

export const KITCHEN_CATEGORY_FILTERS: KitchenCategoryFilter[] = [
  'All',
  'Veg',
  'Biryani',
  'Chicken',
  'Mutton',
  'Rice & Noodles',
  'Tandoori',
  'Other Items',
]

export type KitchenSortOption = 'newest' | 'oldest' | 'longest-waiting'

export type KitchenPriorityLevel = 'Newly received' | 'Waiting' | 'Preparing' | 'Delayed'

const KITCHEN_SETTINGS_KEY = 'temple_city_kitchen_settings_v1'
const NOTIFIED_ORDERS_KEY = 'temple_city_kitchen_notified_orders_v1'

export interface KitchenSettingsState {
  soundEnabled: boolean
  delayedThresholdMinutes: number
  autoRefreshSeconds: number
}

export function getKitchenSettings(): KitchenSettingsState {
  if (typeof window === 'undefined') {
    return { soundEnabled: false, delayedThresholdMinutes: 15, autoRefreshSeconds: 15 }
  }
  try {
    const raw = window.localStorage.getItem(KITCHEN_SETTINGS_KEY)
    if (!raw) return { soundEnabled: false, delayedThresholdMinutes: 15, autoRefreshSeconds: 15 }
    const parsed = JSON.parse(raw) as Partial<KitchenSettingsState>
    return {
      soundEnabled: Boolean(parsed.soundEnabled),
      delayedThresholdMinutes: parsed.delayedThresholdMinutes ?? 15,
      autoRefreshSeconds: parsed.autoRefreshSeconds ?? 15,
    }
  } catch {
    return { soundEnabled: false, delayedThresholdMinutes: 15, autoRefreshSeconds: 15 }
  }
}

export function saveKitchenSettings(next: KitchenSettingsState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(KITCHEN_SETTINGS_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage errors
  }
}

export function getAlreadyNotifiedOrderIds(): Set<string> {
  if (typeof window === 'undefined') return new Set()
  try {
    const raw = window.sessionStorage.getItem(NOTIFIED_ORDERS_KEY)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? new Set(parsed) : new Set()
  } catch {
    return new Set()
  }
}

export function markOrdersAsNotified(orderIds: string[]): void {
  if (typeof window === 'undefined' || orderIds.length === 0) return
  try {
    const current = getAlreadyNotifiedOrderIds()
    for (const id of orderIds) current.add(id)
    window.sessionStorage.setItem(NOTIFIED_ORDERS_KEY, JSON.stringify(Array.from(current)))
  } catch {
    // Ignore storage errors
  }
}

export function playKitchenNotificationChime(): void {
  if (typeof window === 'undefined') return
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(880, ctx.currentTime)
    gain.gain.setValueAtTime(0.08, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.35)
  } catch {
    // Ignore audio context restrictions in headless/autoplay environments
  }
}

export function getElapsedWaitingMinutes(createdAt: string, nowMs: number = Date.now()): number {
  const createdMs = new Date(createdAt).getTime()
  if (Number.isNaN(createdMs)) return 0
  return Math.max(0, Math.floor((nowMs - createdMs) / 60_000))
}

export function getKitchenPriority(
  orderStatus: CustomerOrderStatus,
  elapsedMinutes: number,
  delayedThreshold = 15,
): KitchenPriorityLevel {
  if (orderStatus !== 'Served' && orderStatus !== 'Completed' && elapsedMinutes >= delayedThreshold) {
    return 'Delayed'
  }
  if (orderStatus === 'Preparing') return 'Preparing'
  if (orderStatus === 'Pending' && elapsedMinutes < 5) return 'Newly received'
  return 'Waiting'
}

export function classifyItemForKitchen(
  item: CustomerOrderItem,
  foodsById: Map<string, AdminFoodRecord>,
  categoriesById: Map<string, AdminCategoryRecord>,
): KitchenCategoryFilter {
  const meta = foodsById.get(item.menuItemId)
  const lower = item.nameEn.toLowerCase()

  if (lower.includes('biryani') || lower.includes('kuska')) return 'Biryani'
  if (lower.includes('tandoori')) return 'Tandoori'
  if (lower.includes('rice') || lower.includes('noodles')) return 'Rice & Noodles'
  if (lower.includes('mutton')) return 'Mutton'
  if (lower.includes('chicken') && !lower.includes('biryani')) return 'Chicken'

  if (meta?.dietaryType === 'veg') return 'Veg'
  const cat = meta ? categoriesById.get(meta.categoryId) : undefined
  if (cat?.foodType === 'veg') return 'Veg'

  return 'Other Items'
}

export function sortKitchenOrders(
  orders: CustomerOrderRecord[],
  sortBy: KitchenSortOption,
): CustomerOrderRecord[] {
  return [...orders].sort((a, b) => {
    const timeA = new Date(a.createdAt).getTime()
    const timeB = new Date(b.createdAt).getTime()
    if (sortBy === 'newest') return timeB - timeA
    // Both oldest and longest-waiting place earliest created orders first
    return timeA - timeB
  })
}
