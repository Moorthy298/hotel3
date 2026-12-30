import { useMemo, useState } from 'react'
import { Armchair, CheckCircle2, Receipt } from 'lucide-react'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import { useStoredOrders } from '../../hooks/useStoredOrders'
import { cn } from '../../utils/cn'
import { formatCurrency } from '../../utils/format'
import { updateRestaurantStore } from '../../utils/restaurantStore'
import {
  computeAllTablesStatus,
  type ComputedTableStatus,
  type TableOperationalSummary,
} from '../../utils/tableStatus'
import { Badge, Button, Card, Modal, PageHeader, StatCard } from '../../components/ui'

export function TableMonitoringPage() {
  const { reservedTables } = useRestaurantStore()
  const orders = useStoredOrders()
  const [selectedTable, setSelectedTable] = useState<TableOperationalSummary | null>(null)
  const [statusFilter, setStatusFilter] = useState<'all' | ComputedTableStatus>('all')

  const tableEntries = useMemo(
    () => computeAllTablesStatus(orders, reservedTables),
    [orders, reservedTables],
  )

  const filteredTables = useMemo(
    () =>
      statusFilter === 'all'
        ? tableEntries
        : tableEntries.filter((t) => t.tableStatus === statusFilter),
    [statusFilter, tableEntries],
  )

  const availableCount = tableEntries.filter((t) => t.tableStatus === 'Available').length
  const occupiedCount = tableEntries.filter((t) => t.tableStatus === 'Occupied').length
  const reservedCount = tableEntries.filter((t) => t.tableStatus === 'Reserved').length

  const toggleReserved = (tableNumber: string) => {
    updateRestaurantStore((store) => ({
      ...store,
      reservedTables: {
        ...store.reservedTables,
        [tableNumber]: !store.reservedTables[tableNumber],
      },
    }))
    setSelectedTable(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Table Monitoring"
        description="Live 25-table floor monitor synchronized with customer orders and counter settlements."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Available Tables"
          value={String(availableCount)}
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
          iconBgClass="bg-emerald-50"
        />
        <StatCard
          label="Occupied Tables"
          value={String(occupiedCount)}
          icon={<Receipt className="h-5 w-5 text-sky-600" />}
          iconBgClass="bg-sky-50"
        />
        <StatCard
          label="Reserved Tables"
          value={String(reservedCount)}
          icon={<Armchair className="h-5 w-5 text-amber-600" />}
          iconBgClass="bg-amber-50"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'Available', 'Occupied', 'Reserved'] as const).map((status) => (
          <Button
            key={status}
            variant={statusFilter === status ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter(status)}
          >
            {status === 'all' ? `All (${tableEntries.length})` : status}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {filteredTables.map((entry) => {
          const latestEligible = entry.eligibleOrders[entry.eligibleOrders.length - 1] ?? null
          return (
            <Card
              key={entry.tableNumber}
              className={cn(
                'p-4 transition-all hover:shadow-md',
                entry.tableStatus === 'Occupied' && 'border-sky-300 bg-sky-50/30',
                entry.tableStatus === 'Reserved' && 'border-amber-300 bg-amber-50/30',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-slate-900">
                  {entry.tableNumber}
                </span>
                <Badge
                  variant={
                    entry.tableStatus === 'Occupied'
                      ? 'info'
                      : entry.tableStatus === 'Reserved'
                        ? 'warning'
                        : 'success'
                  }
                  dot
                >
                  {entry.tableStatus}
                </Badge>
              </div>

              <div className="mt-3 min-h-[64px] space-y-1 text-xs text-slate-600">
                {latestEligible ? (
                  <>
                    <p className="font-mono font-semibold text-slate-900">
                      {latestEligible.orderId}
                    </p>
                    <p>
                      {entry.eligibleOrders.length} order(s) ·{' '}
                      <strong className="text-slate-900 tabular-nums">
                        {formatCurrency(entry.balanceDue)}
                      </strong>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Payment: {entry.paymentStatus}
                    </p>
                  </>
                ) : (
                  <p className="text-slate-400">
                    {entry.tableStatus === 'Reserved'
                      ? 'Held for reservation'
                      : entry.paymentStatus === 'Paid'
                        ? 'Last bill settled (Paid)'
                        : 'No active order'}
                  </p>
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                fullWidth
                className="mt-3"
                onClick={() => setSelectedTable(entry)}
              >
                View Details
              </Button>
            </Card>
          )
        })}
      </div>

      <Modal
        isOpen={Boolean(selectedTable)}
        onClose={() => setSelectedTable(null)}
        title={selectedTable?.tableNumber ?? 'Table Details'}
        description={`Status: ${selectedTable?.tableStatus ?? ''} · Payment: ${selectedTable?.paymentStatus ?? ''}`}
        footer={
          <>
            {selectedTable && selectedTable.eligibleOrders.length === 0 && (
              <Button
                variant="outline"
                onClick={() => toggleReserved(selectedTable.tableNumber)}
              >
                {selectedTable.tableStatus === 'Reserved' ? 'Mark Available' : 'Mark Reserved'}
              </Button>
            )}
            <Button variant="primary" onClick={() => setSelectedTable(null)}>
              Close
            </Button>
          </>
        }
      >
        {selectedTable && selectedTable.eligibleOrders.length > 0 ? (
          <div className="space-y-3 text-sm">
            {selectedTable.eligibleOrders.map((ord) => (
              <div key={ord.orderId} className="rounded-xl border border-slate-200 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-slate-900">{ord.orderId}</span>
                  <div className="flex gap-1.5">
                    <Badge variant="warning">{ord.orderStatus}</Badge>
                    <Badge variant={ord.paymentStatus === 'Partially Paid' ? 'info' : 'danger'}>
                      {ord.paymentStatus}
                    </Badge>
                  </div>
                </div>
                {ord.items.map((item) => (
                  <div key={item.menuItemId} className="flex justify-between text-xs">
                    <span>
                      {item.quantity} × {item.nameEn}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatCurrency(item.itemTotal)}
                    </span>
                  </div>
                ))}
              </div>
            ))}
            <div className="flex justify-between font-display font-bold text-slate-900 pt-1">
              <span>Balance Due</span>
              <span className="tabular-nums">{formatCurrency(selectedTable.balanceDue)}</span>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-600">
            No unpaid orders on {selectedTable?.tableNumber}.
          </p>
        )}
      </Modal>
    </div>
  )
}
