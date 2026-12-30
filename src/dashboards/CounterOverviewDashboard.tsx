import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Armchair } from 'lucide-react'
import { restaurantConfig } from '../config/restaurantConfig'
import { mockTables } from '../data'
import { ROUTES } from '../routes/routePaths'
import type { AsyncViewMode } from '../types'
import { TableStatusTile } from '../counter/TableStatusTile'
import { CardGridSkeleton, EmptyState, StatCard, Tabs } from '../components/ui'

export function CounterOverviewDashboard({ viewMode }: { viewMode: AsyncViewMode }) {
  const navigate = useNavigate()
  const [selectedZone, setSelectedZone] = useState<string>('all')

  const zoneTabs = useMemo(
    () => [
      { id: 'all', label: 'All Zones', count: mockTables.length },
      ...restaurantConfig.tablesConfig.zones.map((zone) => ({
        id: zone,
        label: zone,
        count: mockTables.filter((t) => t.zone === zone).length,
      })),
    ],
    [],
  )

  const filteredTables = useMemo(
    () =>
      selectedZone === 'all'
        ? mockTables
        : mockTables.filter((table) => table.zone === selectedZone),
    [selectedZone],
  )

  if (viewMode === 'loading') {
    return <CardGridSkeleton count={8} />
  }

  if (viewMode === 'empty') {
    return (
      <EmptyState
        icon={<Armchair className="h-6 w-6" />}
        title="No dining tables configured"
        description="Tables for this floor plan will appear here once synced from restaurant settings."
      />
    )
  }

  const availableCount = mockTables.filter((t) => t.status === 'available').length
  const occupiedCount = mockTables.filter((t) => t.status === 'occupied').length
  const billingCount = mockTables.filter((t) => t.status === 'billing').length

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Available Tables"
          value={String(availableCount)}
          changeLabel="Ready for immediate seating"
          trend="up"
        />
        <StatCard
          label="Occupied Tables"
          value={String(occupiedCount)}
          changeLabel="Active dining service"
          trend="neutral"
        />
        <StatCard
          label="Pending Settlement"
          value={String(billingCount)}
          changeLabel="Ready for counter billing"
          trend="neutral"
        />
      </div>

      <Tabs items={zoneTabs} activeId={selectedZone} onChange={setSelectedZone} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredTables.map((table) => (
          <TableStatusTile
            key={table.id}
            table={table}
            actionLabel={table.status === 'billing' ? 'Open Billing' : 'Manage Status'}
            onSelect={() =>
              navigate(
                table.status === 'billing'
                  ? ROUTES.COUNTER.BILLING
                  : ROUTES.COUNTER.TABLE_STATUS,
              )
            }
          />
        ))}
      </div>
    </div>
  )
}
