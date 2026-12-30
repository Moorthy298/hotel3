import { restaurantConfig } from '../config/restaurantConfig'
import type { BillLineBreakdown } from '../types'

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat(restaurantConfig.currency.locale, {
    style: 'currency',
    currency: restaurantConfig.currency.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatMinutesLabel(minutes: number): string {
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60
  return remaining === 0 ? `${hours}h` : `${hours}h ${remaining}m`
}

export function format24hTo12h(time24: string): string {
  const [hourStr, minuteStr] = time24.split(':')
  const hour = Number(hourStr)
  const minute = Number(minuteStr ?? '0')
  if (Number.isNaN(hour) || Number.isNaN(minute)) return time24
  const period = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`
}

export function calculateBillTotals(subtotal: number, discountAmount = 0): BillLineBreakdown {
  const clampedSubtotal = Math.max(0, subtotal)
  const clampedDiscount = Math.min(clampedSubtotal, Math.max(0, discountAmount))
  const taxableBase = Math.max(0, clampedSubtotal - clampedDiscount)
  const taxAmount = Number((taxableBase * restaurantConfig.taxes.taxRate).toFixed(2))
  const serviceChargeAmount = Number(
    (taxableBase * restaurantConfig.taxes.serviceChargeRate).toFixed(2),
  )
  const grandTotal = Number((taxableBase + taxAmount + serviceChargeAmount).toFixed(2))

  return {
    subtotal: Number(clampedSubtotal.toFixed(2)),
    taxAmount,
    serviceChargeAmount,
    discountAmount: Number(clampedDiscount.toFixed(2)),
    grandTotal,
  }
}
