import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CreditCard, Receipt } from 'lucide-react'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import { useStoredOrders } from '../../hooks/useStoredOrders'
import { ROUTES } from '../../routes/routePaths'
import { formatCurrency } from '../../utils/format'
import { computeAllTablesStatus } from '../../utils/tableStatus'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  FormField,
  PageHeader,
  Select,
} from '../../components/ui'

export function BillingPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { reservedTables } = useRestaurantStore()
  const orders = useStoredOrders()

  const tables = useMemo(
    () => computeAllTablesStatus(orders, reservedTables),
    [orders, reservedTables],
  )

  const paramTable = searchParams.get('table')
  const defaultPendingTable = tables.find((t) => t.eligibleOrders.length > 0)?.tableNumber ?? 'Table 01'
  const selectedTableNumber = paramTable || defaultPendingTable

  const activeTable =
    tables.find((t) => t.tableNumber === selectedTableNumber) ?? tables[0]

  const handleSelectTable = (tableNumber: string) => {
    setSearchParams({ table: tableNumber })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Consolidated Billing"
        description="Select a table to review individual orders and generate a consolidated unpaid bill."
      />

      <Card>
        <CardContent className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2 sm:items-end">
          <FormField label="Select Table" htmlFor="billing-table-select">
            <Select
              id="billing-table-select"
              value={activeTable.tableNumber}
              onChange={(e) => handleSelectTable(e.target.value)}
            >
              {tables.map((t) => (
                <option key={t.tableNumber} value={t.tableNumber}>
                  {t.tableNumber} — {t.tableStatus}
                  {t.eligibleOrders.length > 0
                    ? ` (${t.eligibleOrders.length} unpaid · ${formatCurrency(t.balanceDue)})`
                    : ''}
                </option>
              ))}
            </Select>
          </FormField>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <Badge
              variant={
                activeTable.tableStatus === 'Occupied'
                  ? 'info'
                  : activeTable.tableStatus === 'Reserved'
                    ? 'warning'
                    : 'success'
              }
              dot
            >
              {activeTable.tableStatus}
            </Badge>
            {activeTable.paymentStatus !== 'None' && (
              <Badge
                variant={
                  activeTable.paymentStatus === 'Paid'
                    ? 'success'
                    : activeTable.paymentStatus === 'Partially Paid'
                      ? 'info'
                      : 'warning'
                }
              >
                {activeTable.paymentStatus}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {activeTable.eligibleOrders.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-6 w-6" />}
          title={`No unpaid orders on ${activeTable.tableNumber}`}
          description="Already-paid orders are preserved in Payment History and never included in a new unpaid bill."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Individual Orders Breakdown */}
          <div className="space-y-4 lg:col-span-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Individual Orders ({activeTable.eligibleOrders.length})
            </h2>
            {activeTable.eligibleOrders.map((ord, idx) => (
              <Card key={ord.orderId}>
                <CardHeader className="py-3">
                  <div>
                    <CardTitle className="font-mono text-sm">
                      Order {idx + 1}: {ord.orderId}
                    </CardTitle>
                    <CardDescription>
                      {ord.orderDate} · {ord.orderTime}
                    </CardDescription>
                  </div>
                  <Badge variant="warning">{ord.paymentStatus}</Badge>
                </CardHeader>
                <CardContent className="divide-y divide-slate-100 py-3">
                  {ord.items.map((item) => (
                    <div
                      key={item.menuItemId}
                      className="flex items-center justify-between py-2 text-sm"
                    >
                      <div>
                        <p className="font-medium text-slate-900">
                          {item.nameEn} × {item.quantity}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          Unit: {formatCurrency(item.unitPrice)}
                        </p>
                      </div>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(item.itemTotal)}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Consolidated Table Bill */}
          <Card className="lg:col-span-2 h-fit">
            <CardHeader>
              <div>
                <CardTitle>Consolidated Table Bill</CardTitle>
                <CardDescription>
                  {activeTable.tableNumber} · {activeTable.billNumber}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="divide-y divide-slate-100">
                {activeTable.consolidatedItems.map((item, idx) => (
                  <div
                    key={`${item.menuItemId}-${idx}`}
                    className="flex justify-between py-2 text-xs"
                  >
                    <span>
                      {item.quantity} × {item.nameEn}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatCurrency(item.itemTotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 border-t border-slate-200 pt-3">
                <div className="flex justify-between text-slate-600">
                  <span>Total Quantities</span>
                  <span className="font-medium tabular-nums">{activeTable.totalQuantity}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatCurrency(activeTable.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST ({(activeTable.gstRate * 100).toFixed(0)}%)</span>
                  <span className="tabular-nums">{formatCurrency(activeTable.tax)}</span>
                </div>
                <div className="flex justify-between font-semibold text-slate-900">
                  <span>Grand Total</span>
                  <span className="tabular-nums">{formatCurrency(activeTable.grandTotal)}</span>
                </div>
                {activeTable.alreadyPaid > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Already Paid</span>
                    <span className="tabular-nums">-{formatCurrency(activeTable.alreadyPaid)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200 pt-2.5 font-display text-base font-bold text-slate-950">
                  <span>Balance Due</span>
                  <span className="tabular-nums">{formatCurrency(activeTable.balanceDue)}</span>
                </div>
              </div>

              <Button
                variant="secondary"
                size="lg"
                fullWidth
                leftIcon={<CreditCard className="h-4 w-4" />}
                onClick={() =>
                  navigate(
                    `${ROUTES.COUNTER.PAYMENT_MANAGEMENT}?table=${encodeURIComponent(activeTable.tableNumber)}`,
                  )
                }
              >
                Proceed to Payment
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
