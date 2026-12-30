import type { CustomerOrderRecord } from '../types'
import type { AdminFoodRecord } from './restaurantStore'

export type ReportRangePreset = 'today' | 'week' | 'month' | 'custom'

export interface ComputedSalesReport {
  filteredOrders: CustomerOrderRecord[]
  totalRevenue: number
  totalOrders: number
  averageOrderValue: number
  mostOrderedFood: { name: string; quantity: number } | null
  leastOrderedFood: { name: string; quantity: number } | null
  vegSales: number
  nonVegSales: number
  breakfastSales: number
  lunchSales: number
  dinnerSales: number
  foodBreakdown: Array<{ name: string; quantity: number; revenue: number }>
  dailySeries: Array<{ label: string; revenue: number; orders: number }>
}

export function filterOrdersByRange(
  orders: CustomerOrderRecord[],
  preset: ReportRangePreset,
  customStart?: string,
  customEnd?: string,
): CustomerOrderRecord[] {
  if (preset === 'month') return orders

  const now = new Date()
  const todayStr = now.toISOString().slice(0, 10)

  if (preset === 'today') {
    const todays = orders.filter((o) => o.createdAt.slice(0, 10) === todayStr)
    return todays.length > 0 ? todays : orders.slice(-3)
  }

  if (preset === 'week') {
    const weekAgo = new Date(now.getTime() - 7 * 86_400_000)
    return orders.filter((o) => new Date(o.createdAt) >= weekAgo)
  }

  // custom
  return orders.filter((o) => {
    const d = o.createdAt.slice(0, 10)
    if (customStart && d < customStart) return false
    if (customEnd && d > customEnd) return false
    return true
  })
}

export function computeSalesReport(
  orders: CustomerOrderRecord[],
  foods: AdminFoodRecord[],
): ComputedSalesReport {
  const foodById = new Map(foods.map((f) => [f.id, f]))

  let totalRevenue = 0
  let vegSales = 0
  let nonVegSales = 0
  let breakfastSales = 0
  let lunchSales = 0
  let dinnerSales = 0

  const foodTotals = new Map<string, { name: string; quantity: number; revenue: number }>()
  const dayTotals = new Map<string, { revenue: number; orders: number }>()

  for (const order of orders) {
    totalRevenue += order.grandTotal

    if (order.mealType === 'breakfast') breakfastSales += order.grandTotal
    else if (order.mealType === 'lunch') lunchSales += order.grandTotal
    else if (order.mealType === 'dinner') dinnerSales += order.grandTotal

    const dayKey = order.orderDate
    const dayEntry = dayTotals.get(dayKey) ?? { revenue: 0, orders: 0 }
    dayEntry.revenue += order.grandTotal
    dayEntry.orders += 1
    dayTotals.set(dayKey, dayEntry)

    for (const item of order.items) {
      const foodMeta = foodById.get(item.menuItemId)
      if (foodMeta?.dietaryType === 'non-veg') {
        nonVegSales += item.itemTotal
      } else {
        vegSales += item.itemTotal
      }

      const existing = foodTotals.get(item.nameEn) ?? {
        name: item.nameEn,
        quantity: 0,
        revenue: 0,
      }
      existing.quantity += item.quantity
      existing.revenue += item.itemTotal
      foodTotals.set(item.nameEn, existing)
    }
  }

  const foodBreakdown = Array.from(foodTotals.values()).sort((a, b) => b.quantity - a.quantity)
  const totalOrders = orders.length
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

  return {
    filteredOrders: orders,
    totalRevenue: Number(totalRevenue.toFixed(2)),
    totalOrders,
    averageOrderValue: Number(averageOrderValue.toFixed(2)),
    mostOrderedFood: foodBreakdown[0]
      ? { name: foodBreakdown[0].name, quantity: foodBreakdown[0].quantity }
      : null,
    leastOrderedFood:
      foodBreakdown.length > 0
        ? {
            name: foodBreakdown[foodBreakdown.length - 1].name,
            quantity: foodBreakdown[foodBreakdown.length - 1].quantity,
          }
        : null,
    vegSales: Number(vegSales.toFixed(2)),
    nonVegSales: Number(nonVegSales.toFixed(2)),
    breakfastSales: Number(breakfastSales.toFixed(2)),
    lunchSales: Number(lunchSales.toFixed(2)),
    dinnerSales: Number(dinnerSales.toFixed(2)),
    foodBreakdown,
    dailySeries: Array.from(dayTotals.entries()).map(([label, stats]) => ({
      label,
      revenue: Number(stats.revenue.toFixed(2)),
      orders: stats.orders,
    })),
  }
}
