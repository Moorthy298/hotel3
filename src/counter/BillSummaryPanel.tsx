import { restaurantConfig } from '../config/restaurantConfig'
import type { OrderItem } from '../types'
import { calculateBillTotals, formatCurrency } from '../utils/format'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui'

export interface BillSummaryPanelProps {
  title?: string
  tableNumber: string
  orderNumber: string
  items: OrderItem[]
  discountAmount?: number
}

export function BillSummaryPanel({
  title = 'Itemized Guest Bill',
  tableNumber,
  orderNumber,
  items,
  discountAmount = 0,
}: BillSummaryPanelProps) {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const totals = calculateBillTotals(subtotal, discountAmount)

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>{title}</CardTitle>
          <p className="text-xs text-slate-500">
            Table {tableNumber} · Order {orderNumber}
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="divide-y divide-slate-100">
          {items.map((item) => (
            <div key={item.id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
              <div>
                <p className="font-medium text-slate-900">
                  {item.quantity}x {item.name}
                </p>
                {item.notes && <p className="text-xs text-slate-500">{item.notes}</p>}
              </div>
              <span className="font-medium text-slate-900 tabular-nums">
                {formatCurrency(item.unitPrice * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2 border-t border-slate-200 pt-3 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatCurrency(totals.subtotal)}</span>
          </div>
          {totals.discountAmount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span className="tabular-nums">-{formatCurrency(totals.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-600">
            <span>{restaurantConfig.taxes.taxLabel}</span>
            <span className="tabular-nums">{formatCurrency(totals.taxAmount)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>{restaurantConfig.taxes.serviceChargeLabel}</span>
            <span className="tabular-nums">{formatCurrency(totals.serviceChargeAmount)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2.5 font-display text-base font-bold text-slate-900">
            <span>Grand Total</span>
            <span className="tabular-nums">{formatCurrency(totals.grandTotal)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
