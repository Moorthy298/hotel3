import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { mockOrders } from '../../data'
import type { AsyncViewMode, Order } from '../../types'
import { formatCurrency } from '../../utils/format'
import { StatusBadge, ViewStateSwitch } from '../../components/common'
import { Badge, DataTable, Input, PageHeader, type TableColumn } from '../../components/ui'

export function OrderHistoryPage() {
  const [viewMode, setViewMode] = useState<AsyncViewMode>('data')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return mockOrders
    return mockOrders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.tableNumber.toLowerCase().includes(q),
    )
  }, [query])

  const columns: TableColumn<Order>[] = [
    {
      key: 'order',
      header: 'Order ID',
      render: (row) => (
        <div>
          <p className="font-mono font-semibold text-slate-900">{row.orderNumber}</p>
          <p className="text-xs text-slate-500">{row.placedAtLabel}</p>
        </div>
      ),
    },
    {
      key: 'table',
      header: 'Table',
      render: (row) => <Badge variant="neutral">{row.tableNumber}</Badge>,
    },
    {
      key: 'items',
      header: 'Dishes',
      render: (row) => <span className="text-xs text-slate-600">{row.items.length} items</span>,
    },
    {
      key: 'orderStatus',
      header: 'Kitchen',
      render: (row) => <StatusBadge domain="order" value={row.status} />,
    },
    {
      key: 'paymentStatus',
      header: 'Payment',
      render: (row) => <StatusBadge domain="payment" value={row.paymentStatus} />,
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-slate-900 tabular-nums">
          {formatCurrency(row.totalAmount)}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Order History"
        description="Search past and active dine-in orders across service shifts."
        actions={<ViewStateSwitch mode={viewMode} onChange={setViewMode} />}
      />

      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by order number or table (e.g., T-02)..."
        leftIcon={<Search className="h-4 w-4" />}
      />

      <DataTable
        columns={columns}
        data={viewMode === 'empty' ? [] : filtered}
        keyExtractor={(row) => row.id}
        isLoading={viewMode === 'loading'}
        emptyTitle="No matching orders"
        emptyDescription="Clear your search filter or wait for new guest orders."
      />
    </div>
  )
}
