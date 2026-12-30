import { useState } from 'react'
import { Link } from 'react-router-dom'
import { mockTables } from '../../data'
import { ROUTES } from '../../routes/routePaths'
import type { AsyncViewMode, DiningTable } from '../../types'
import { formatCurrency, formatMinutesLabel } from '../../utils/format'
import { StatusBadge, ViewStateSwitch } from '../../components/common'
import { Badge, Button, DataTable, PageHeader, type TableColumn } from '../../components/ui'

export function TableStatusPage() {
  const [viewMode, setViewMode] = useState<AsyncViewMode>('data')

  const columns: TableColumn<DiningTable>[] = [
    {
      key: 'tableNumber',
      header: 'Table',
      render: (row) => (
        <div>
          <span className="font-mono font-bold text-slate-900">{row.tableNumber}</span>
          <p className="text-xs text-slate-500">{row.label}</p>
        </div>
      ),
    },
    {
      key: 'zone',
      header: 'Zone',
      render: (row) => <Badge variant="neutral">{row.zone}</Badge>,
    },
    {
      key: 'occupancy',
      header: 'Guests / Cap',
      render: (row) => (
        <span className="tabular-nums text-slate-700">
          {row.guestCount ?? 0} / {row.capacity}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Current Status',
      render: (row) => <StatusBadge domain="table" value={row.status} />,
    },
    {
      key: 'seated',
      header: 'Seated Time',
      render: (row) => (
        <span className="text-xs text-slate-500">
          {row.seatedMinutes ? formatMinutesLabel(row.seatedMinutes) : '—'}
        </span>
      ),
    },
    {
      key: 'bill',
      header: 'Open Check',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-slate-900 tabular-nums">
          {typeof row.currentBillAmount === 'number'
            ? formatCurrency(row.currentBillAmount)
            : '—'}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Table Status"
        description="Operational table turn board, guest party sizes, and active check links."
        actions={
          <>
            <ViewStateSwitch mode={viewMode} onChange={setViewMode} />
            <Link to={ROUTES.COUNTER.BILLING}>
              <Button variant="primary">Go to Billing Desk</Button>
            </Link>
          </>
        }
      />

      <DataTable
        columns={columns}
        data={viewMode === 'empty' ? [] : mockTables}
        keyExtractor={(row) => row.id}
        isLoading={viewMode === 'loading'}
        emptyTitle="No table statuses to display"
        emptyDescription="Active dining tables and seating durations will list here."
      />
    </div>
  )
}
