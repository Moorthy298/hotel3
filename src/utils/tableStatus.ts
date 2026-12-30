import { restaurantConfig } from '../config/restaurantConfig'
import type {
  CustomerOrderItem,
  CustomerOrderRecord,
  CustomerPaymentStatus,
} from '../types'

export type ComputedTableStatus = 'Available' | 'Occupied' | 'Reserved'

export interface TableOperationalSummary {
  tableNumber: string
  shortNumber: string
  tableStatus: ComputedTableStatus
  paymentStatus: CustomerPaymentStatus | 'None'
  eligibleOrders: CustomerOrderRecord[]
  allTableOrders: CustomerOrderRecord[]
  consolidatedItems: CustomerOrderItem[]
  billNumber: string
  totalQuantity: number
  subtotal: number
  gstRate: number
  tax: number
  grandTotal: number
  alreadyPaid: number
  balanceDue: number
}

function consolidateOrderItems(orders: CustomerOrderRecord[]): CustomerOrderItem[] {
  const byKey = new Map<string, CustomerOrderItem>()

  for (const order of orders) {
    for (const item of order.items) {
      // Preserve distinct unit prices if an admin updated price between orders!
      const key = `${item.menuItemId}__${item.unitPrice}`
      const existing = byKey.get(key)
      if (existing) {
        const nextQty = existing.quantity + item.quantity
        byKey.set(key, {
          ...existing,
          quantity: nextQty,
          itemTotal: Number((existing.unitPrice * nextQty).toFixed(2)),
        })
      } else {
        byKey.set(key, { ...item })
      }
    }
  }

  return Array.from(byKey.values())
}

/**
 * Computes live status, consolidated unpaid bill, and payment status for all 25 tables
 * strictly from stored orders and reservations.
 */
export function computeAllTablesStatus(
  orders: CustomerOrderRecord[],
  reservedTables: Record<string, boolean>,
): TableOperationalSummary[] {
  const todayCompact = new Date().toISOString().slice(0, 10).replace(/-/g, '')

  return Array.from({ length: restaurantConfig.tablesConfig.totalTables }, (_, idx) => {
    const shortNumber = String(idx + 1).padStart(2, '0')
    const tableNumber = `Table ${shortNumber}`

    const allTableOrders = orders.filter((o) => o.tableNumber === tableNumber)

    // Eligible unpaid / partially-paid orders (never include already-paid orders)
    const eligibleOrders = allTableOrders.filter((o) => o.paymentStatus !== 'Paid')
    const hasPendingOrActive = allTableOrders.some(
      (o) => o.paymentStatus !== 'Paid',
    )

    const isReserved = Boolean(reservedTables[tableNumber])
    const tableStatus: ComputedTableStatus = hasPendingOrActive
      ? 'Occupied'
      : isReserved
        ? 'Reserved'
        : 'Available'

    const consolidatedItems = consolidateOrderItems(eligibleOrders)
    const totalQuantity = consolidatedItems.reduce((sum, item) => sum + item.quantity, 0)
    const subtotal = Number(
      eligibleOrders.reduce((sum, o) => sum + o.subtotal, 0).toFixed(2),
    )
    const tax = Number(eligibleOrders.reduce((sum, o) => sum + o.tax, 0).toFixed(2))
    const grandTotal = Number(
      eligibleOrders.reduce((sum, o) => sum + o.grandTotal, 0).toFixed(2),
    )
    const alreadyPaid = Number(
      eligibleOrders.reduce((sum, o) => sum + (o.paidAmount ?? 0), 0).toFixed(2),
    )
    const balanceDue = Math.max(0, Number((grandTotal - alreadyPaid).toFixed(2)))
    const gstRate = eligibleOrders[0]?.gstRate ?? 0

    let paymentStatus: CustomerPaymentStatus | 'None' = 'None'
    if (eligibleOrders.length > 0) {
      paymentStatus = alreadyPaid > 0 ? 'Partially Paid' : 'Unpaid'
    } else if (allTableOrders.length > 0) {
      paymentStatus = 'Paid'
    }

    const billNumber =
      eligibleOrders.length === 1
        ? eligibleOrders[0].billNumber
        : `CBILL-${todayCompact}-T${shortNumber}`

    return {
      tableNumber,
      shortNumber,
      tableStatus,
      paymentStatus,
      eligibleOrders,
      allTableOrders,
      consolidatedItems,
      billNumber,
      totalQuantity,
      subtotal,
      gstRate,
      tax,
      grandTotal,
      alreadyPaid,
      balanceDue,
    }
  })
}

