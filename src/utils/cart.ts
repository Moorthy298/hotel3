import { loadRestaurantStore } from './restaurantStore'

export interface CartCalculableItem {
  unitPrice: number
  quantity: number
}

export interface CartSummaryTotals {
  totalItems: number
  cartSubtotal: number
  gstRate: number
  taxAmount: number
  grandTotal: number
}

export function calculateItemSubtotal(unitPrice: number, quantity: number): number {
  const safePrice = Math.max(0, unitPrice)
  const safeQty = Math.max(0, Math.floor(quantity))
  return Number((safePrice * safeQty).toFixed(2))
}

export function calculateCartSummary(
  items: CartCalculableItem[],
  gstRateOverride?: number,
): CartSummaryTotals {
  let totalItems = 0
  let cartSubtotal = 0

  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.quantity))
    totalItems += qty
    cartSubtotal += calculateItemSubtotal(item.unitPrice, qty)
  }

  const roundedSubtotal = Number(cartSubtotal.toFixed(2))
  const configuredRate =
    typeof gstRateOverride === 'number'
      ? gstRateOverride
      : loadRestaurantStore().settings.gstRate
  const safeGstRate = Math.max(0, configuredRate)
  const taxAmount = Number((roundedSubtotal * safeGstRate).toFixed(2))
  const grandTotal = Number((roundedSubtotal + taxAmount).toFixed(2))

  return {
    totalItems,
    cartSubtotal: roundedSubtotal,
    gstRate: safeGstRate,
    taxAmount,
    grandTotal,
  }
}
