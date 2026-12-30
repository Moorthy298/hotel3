import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Armchair,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Receipt,
} from 'lucide-react'
import { useCounterPayments } from '../../hooks/useCounterPayments'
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
  DataTable,
  PageHeader,
  StatCard,
  type TableColumn,
} from '../../components/ui'
import type { TableOperationalSummary } from '../../utils/tableStatus'

export function CounterDashboardPage() {
  const { reservedTables } = useRestaurantStore()
  const orders = useStoredOrders()
  const payments = useCounterPayments()

  const tables = useMemo(
    () => computeAllTablesStatus(orders, reservedTables),
    [orders, reservedTables],
  )

  const totalTables = tables.length
  const availableCount = tables.filter((t) => t.tableStatus === 'Available').length
  const occupiedCount = tables.filter((t) => t.tableStatus === 'Occupied').length
  const reservedCount = tables.filter((t) => t.tableStatus === 'Reserved').length

  const pendingTables = useMemo(
    () => tables.filter((t) => t.balanceDue > 0),
    [tables],
  )
  const pendingAmount = pendingTables.reduce((sum, t) => sum + t.balanceDue, 0)

  const todaysCollections = useMemo(() => {
    const counterCollected = payments.reduce((sum, p) => sum + p.amountPaid, 0)
    const seededPaidTotal = orders
      .filter((o) => o.id.startsWith('seed-') && o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + o.grandTotal, 0)
    return Number((counterCollected + seededPaidTotal).toFixed(2))
  }, [orders, payments])

  const columns: TableColumn<TableOperationalSummary>[] = [
    {
      key: 'table',
      header: 'Table',
      render: (row) => <span className="font-display font-bold text-slate-900">{row.tableNumber}</span>,
    },
    {
      key: 'orders',
      header: 'Unpaid Orders',
      render: (row) => <Badge variant="neutral">{row.eligibleOrders.length} order(s)</Badge>,
    },
    {
      key: 'status',
      header: 'Payment Status',
      render: (row) => (
        <Badge
          variant={row.paymentStatus === 'Partially Paid' ? 'info' : 'warning'}
          dot
        >
          {row.paymentStatus}
        </Badge>
      ),
    },
    {
      key: 'balance',
      header: 'Balance Due',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-slate-900 tabular-nums">
          {formatCurrency(row.balanceDue)}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (row) => (
        <Link to={`${ROUTES.COUNTER.BILLING}?table=${encodeURIComponent(row.tableNumber)}`}>
          <Button variant="outline" size="sm">
            Open Bill
          </Button>
        </Link>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Counter Dashboard"
        description="Live 25-table floor overview, pending bills, and shift collections."
        badge={<Badge variant="success">POS Active</Badge>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Total Tables"
          value={String(totalTables)}
          icon={<Armchair className="h-5 w-5 text-slate-600" />}
          iconBgClass="bg-slate-100"
        />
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
        <StatCard
          label="Pending Payments"
          value={String(pendingTables.length)}
          changeLabel={formatCurrency(pendingAmount)}
          icon={<CreditCard className="h-5 w-5 text-rose-600" />}
          iconBgClass="bg-rose-50"
        />
        <StatCard
          label="Today's Collections"
          value={formatCurrency(todaysCollections)}
          changeLabel={`${payments.length} counter txn(s)`}
          trend="up"
          icon={<DollarSign className="h-5 w-5 text-emerald-600" />}
          iconBgClass="bg-emerald-50"
        />
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Tables Awaiting Settlement</CardTitle>
            <CardDescription>Open bills synchronized from customer orders</CardDescription>
          </div>
          <Link to={ROUTES.COUNTER.TABLE_OVERVIEW}>
            <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
              View All 25 Tables
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            data={pendingTables}
            keyExtractor={(row) => row.tableNumber}
            emptyTitle="All tables settled"
            emptyDescription="There are currently no pending unpaid bills."
            className="border-0 rounded-none shadow-none"
          />
        </CardContent>
      </Card>
    </div>
  )
}
