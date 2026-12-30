import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Receipt } from 'lucide-react'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import { useStoredOrders } from '../../hooks/useStoredOrders'
import { ROUTES } from '../../routes/routePaths'
import { cn } from '../../utils/cn'
import { formatCurrency } from '../../utils/format'
import {
  computeAllTablesStatus,
  type ComputedTableStatus,
  type TableOperationalSummary,
} from '../../utils/tableStatus'
import { Badge, Button, Card, Modal, PageHeader } from '../../components/ui'

export function TableOverviewPage() {
  const navigate = useNavigate()
  const { reservedTables } = useRestaurantStore()
  const orders = useStoredOrders()
  const [statusFilter, setStatusFilter] = useState<'all' | ComputedTableStatus>('all')
  const [selectedTableNumber, setSelectedTableNumber] = useState<string | null>(null)

  const tables = useMemo(
    () => computeAllTablesStatus(orders, reservedTables),
    [orders, reservedTables],
  )

  const filteredTables = useMemo(
    () =>
      statusFilter === 'all'
        ? tables
        : tables.filter((t) => t.tableStatus === statusFilter),
    [statusFilter, tables],
  )

  const selectedTable: TableOperationalSummary | null = useMemo(
    () => tables.find((t) => t.tableNumber === selectedTableNumber) ?? null,
    [selectedTableNumber, tables],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Table Overview"
        description="All 25 dining tables with live occupancy, order counts, bill totals, and payment status."
      />

      <div className="flex flex-wrap gap-2">
        {(['all', 'Available', 'Occupied', 'Reserved'] as const).map((status) => (
          <Button
            key={status}
            variant={statusFilter === status ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter(status)}
          >
            {status === 'all' ? `All (${tables.length})` : status}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {filteredTables.map((table) => (
          <Card
            key={table.tableNumber}
            onClick={() => setSelectedTableNumber(table.tableNumber)}
            className={cn(
              'cursor-pointer p-4 transition-all hover:shadow-md',
              table.tableStatus === 'Occupied' && 'border-sky-300 bg-sky-50/30',
              table.tableStatus === 'Reserved' && 'border-amber-300 bg-amber-50/30',
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-base font-bold text-slate-900">
                {table.tableNumber}
              </span>
              <Badge
                variant={
                  table.tableStatus === 'Occupied'
                    ? 'info'
                    : table.tableStatus === 'Reserved'
                      ? 'warning'
                      : 'success'
                }
                dot
              >
                {table.tableStatus}
              </Badge>
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Orders</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {table.eligibleOrders.length}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total Bill</span>
                <span className="font-display font-bold text-slate-900 tabular-nums">
                  {formatCurrency(table.balanceDue > 0 ? table.balanceDue : table.grandTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-500">Payment</span>
                {table.paymentStatus === 'None' ? (
                  <span className="text-slate-400">—</span>
                ) : (
                  <Badge
                    variant={
                      table.paymentStatus === 'Paid'
                        ? 'success'
                        : table.paymentStatus === 'Partially Paid'
                          ? 'info'
                          : 'warning'
                    }
                  >
                    {table.paymentStatus}
                  </Badge>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Table Order Details Modal */}
      <Modal
        isOpen={Boolean(selectedTable)}
        onClose={() => setSelectedTableNumber(null)}
        title={selectedTable ? `${selectedTable.tableNumber} — Order Details` : 'Table Details'}
        description={
          selectedTable
            ? `Status: ${selectedTable.tableStatus} · Payment: ${selectedTable.paymentStatus}`
            : undefined
        }
        maxWidthClass="max-w-2xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setSelectedTableNumber(null)}>
              Close
            </Button>
            {selectedTable && selectedTable.eligibleOrders.length > 0 && (
              <Button
                variant="secondary"
                leftIcon={<Receipt className="h-4 w-4" />}
                onClick={() =>
                  navigate(
                    `${ROUTES.COUNTER.BILLING}?table=${encodeURIComponent(selectedTable.tableNumber)}`,
                  )
                }
              >
                Open Consolidated Bill
              </Button>
            )}
          </>
        }
      >
        {selectedTable && (
          <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">
            {selectedTable.allTableOrders.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                No orders recorded for {selectedTable.tableNumber}.
              </p>
            ) : (
              <>
                {selectedTable.allTableOrders.map((ord, index) => (
                  <div
                    key={ord.orderId}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                      <div>
                        <p className="font-mono text-xs font-bold text-slate-900">
                          Order {index + 1}: {ord.orderId}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {ord.orderDate} · {ord.orderTime}
                        </p>
                      </div>
                      <div className="flex gap-1.5">
                        <Badge variant="neutral">{ord.orderStatus}</Badge>
                        <Badge
                          variant={
                            ord.paymentStatus === 'Paid'
                              ? 'success'
                              : ord.paymentStatus === 'Partially Paid'
                                ? 'info'
                                : 'warning'
                          }
                        >
                          {ord.paymentStatus}
                        </Badge>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {ord.items.map((item) => (
                        <div
                          key={item.menuItemId}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="text-slate-800">
                            {item.nameEn} × {item.quantity}{' '}
                            <span className="text-slate-400">
                              ({formatCurrency(item.unitPrice)})
                            </span>
                          </span>
                          <span className="font-semibold text-slate-900 tabular-nums">
                            {formatCurrency(item.itemTotal)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between border-t border-slate-200 pt-2 text-xs font-bold text-slate-900">
                      <span>Order Total</span>
                      <span className="tabular-nums">{formatCurrency(ord.grandTotal)}</span>
                    </div>
                  </div>
                ))}

                {selectedTable.eligibleOrders.length > 0 && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-sm space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-600">
                      <span>Consolidated Unpaid Bill ({selectedTable.eligibleOrders.length} orders)</span>
                      <span className="font-semibold tabular-nums">
                        {formatCurrency(selectedTable.grandTotal)}
                      </span>
                    </div>
                    {selectedTable.alreadyPaid > 0 && (
                      <div className="flex justify-between text-xs text-emerald-700">
                        <span>Already Paid</span>
                        <span className="tabular-nums">-{formatCurrency(selectedTable.alreadyPaid)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-display font-bold text-slate-900">
                      <span>Balance Due</span>
                      <span className="tabular-nums">{formatCurrency(selectedTable.balanceDue)}</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
