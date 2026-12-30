import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Armchair,
  ArrowRight,
  CheckCircle2,
  DollarSign,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react'
import { restaurantConfig } from '../../config/restaurantConfig'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import { useStoredOrders } from '../../hooks/useStoredOrders'
import { SimpleBarChart } from '../../admin/SimpleBarChart'
import { ROUTES } from '../../routes/routePaths'
import type { CustomerOrderRecord } from '../../types'
import { formatCurrency } from '../../utils/format'
import { computeSalesReport } from '../../utils/reportAnalytics'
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
  Tabs,
  type TableColumn,
} from '../../components/ui'

export function AdminDashboardPage() {
  const { foods, reservedTables } = useRestaurantStore()
  const orders = useStoredOrders()
  const [chartTab, setChartTab] = useState<'daily' | 'weekly' | 'monthly'>('daily')

  const report = useMemo(() => computeSalesReport(orders, foods), [orders, foods])

  const activeFoodCount = useMemo(
    () => foods.filter((f) => f.isEnabled && f.isAvailable).length,
    [foods],
  )

  const totalTables = restaurantConfig.tablesConfig.totalTables
  const occupiedTableSet = useMemo(() => {
    const active = new Set<string>()
    for (const o of orders) {
      if (o.orderStatus !== 'Completed') {
        active.add(o.tableNumber)
      }
    }
    return active
  }, [orders])

  const occupiedCount = occupiedTableSet.size
  const reservedOnlyCount = Object.keys(reservedTables).filter(
    (tbl) => reservedTables[tbl] && !occupiedTableSet.has(tbl),
  ).length
  const availableCount = Math.max(0, totalTables - occupiedCount - reservedOnlyCount)

  const chartData = useMemo(() => {
    if (chartTab === 'daily') {
      return report.dailySeries.map((d) => ({
        label: d.label,
        value: d.revenue,
        subLabel: `${d.orders} orders`,
        accentClass: 'bg-indigo-600',
      }))
    }
    if (chartTab === 'weekly') {
      return [
        { label: 'Week 1 (Dec 01–07)', value: 4250, accentClass: 'bg-emerald-600' },
        { label: 'Week 2 (Dec 08–14)', value: 5180, accentClass: 'bg-emerald-600' },
        {
          label: 'Current Week (Live Mock)',
          value: report.totalRevenue,
          subLabel: `${report.totalOrders} orders`,
          accentClass: 'bg-indigo-600',
        },
      ]
    }
    return [
      { label: 'October', value: 18420, accentClass: 'bg-amber-500' },
      { label: 'November', value: 21340, accentClass: 'bg-amber-500' },
      {
        label: 'December (MTD + Stored)',
        value: 14200 + report.totalRevenue,
        accentClass: 'bg-indigo-600',
      },
    ]
  }, [chartTab, report])

  const recentColumns: TableColumn<CustomerOrderRecord>[] = [
    {
      key: 'orderId',
      header: 'Order ID',
      render: (row) => <span className="font-mono font-semibold text-slate-900">{row.orderId}</span>,
    },
    {
      key: 'table',
      header: 'Table',
      render: (row) => <Badge variant="neutral">{row.tableNumber}</Badge>,
    },
    {
      key: 'meal',
      header: 'Meal',
      render: (row) => <span className="capitalize text-xs font-medium">{row.mealType}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge
          variant={
            row.orderStatus === 'Completed'
              ? 'success'
              : row.orderStatus === 'Preparing'
                ? 'info'
                : 'warning'
          }
          dot
        >
          {row.orderStatus}
        </Badge>
      ),
    },
    {
      key: 'total',
      header: 'Grand Total',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-slate-900 tabular-nums">
          {formatCurrency(row.grandTotal)}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        description="Live operational overview calculated from stored orders, menu catalog, and 25-table floor status."
        badge={<Badge variant="primary">Prakash Restaurant OS</Badge>}
      />

      {/* 6 Required Dashboard KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Today's Revenue"
          value={formatCurrency(report.totalRevenue)}
          changeLabel="From stored orders"
          trend="up"
          icon={<DollarSign className="h-5 w-5 text-emerald-600" />}
          iconBgClass="bg-emerald-50"
        />
        <StatCard
          label="Total Orders"
          value={String(report.totalOrders)}
          changeLabel={`Avg ${formatCurrency(report.averageOrderValue)}`}
          trend="up"
          icon={<ShoppingBag className="h-5 w-5 text-indigo-600" />}
          iconBgClass="bg-indigo-50"
        />
        <StatCard
          label="Active Food Items"
          value={String(activeFoodCount)}
          changeLabel={`${foods.length} total catalog`}
          trend="neutral"
          icon={<UtensilsCrossed className="h-5 w-5 text-amber-600" />}
          iconBgClass="bg-amber-50"
        />
        <StatCard
          label="Total Tables"
          value={String(totalTables)}
          changeLabel="Configured capacity"
          trend="neutral"
          icon={<Armchair className="h-5 w-5 text-slate-600" />}
          iconBgClass="bg-slate-100"
        />
        <StatCard
          label="Available Tables"
          value={String(availableCount)}
          changeLabel="Ready for seating"
          trend="up"
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
          iconBgClass="bg-emerald-50"
        />
        <StatCard
          label="Occupied Tables"
          value={String(occupiedCount)}
          changeLabel={`${reservedOnlyCount} reserved`}
          trend="neutral"
          icon={<Armchair className="h-5 w-5 text-sky-600" />}
          iconBgClass="bg-sky-50"
        />
      </div>

      {/* Sales Charts + Meal-Wise Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Sales Revenue Overview</CardTitle>
              <CardDescription>Switch between daily, weekly, and monthly views</CardDescription>
            </div>
            <Tabs
              items={[
                { id: 'daily', label: 'Daily' },
                { id: 'weekly', label: 'Weekly' },
                { id: 'monthly', label: 'Monthly' },
              ]}
              activeId={chartTab}
              onChange={(id) => setChartTab(id as 'daily' | 'weekly' | 'monthly')}
            />
          </CardHeader>
          <CardContent>
            <SimpleBarChart data={chartData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Meal-Wise Sales Summary</CardTitle>
              <CardDescription>Breakfast, Lunch & Dinner revenue</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <SimpleBarChart
              data={[
                { label: 'Breakfast (07–11)', value: report.breakfastSales, accentClass: 'bg-amber-500' },
                { label: 'Lunch (11–15)', value: report.lunchSales, accentClass: 'bg-emerald-600' },
                { label: 'Dinner (18–22)', value: report.dinnerSales, accentClass: 'bg-rose-500' },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      {/* Most Ordered Foods + Recent Orders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Most Ordered Foods</CardTitle>
              <CardDescription>Top dishes by quantity sold</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <SimpleBarChart
              isCurrency={false}
              data={report.foodBreakdown.slice(0, 5).map((item) => ({
                label: item.name,
                value: item.quantity,
                subLabel: formatCurrency(item.revenue),
                accentClass: 'bg-amber-500',
              }))}
            />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Latest customer & seeded orders</CardDescription>
            </div>
            <Link to={ROUTES.ADMIN.REPORTS}>
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                Full Sales Reports
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <DataTable
              columns={recentColumns}
              data={[...orders].reverse().slice(0, 5)}
              keyExtractor={(row) => row.id}
              className="border-0 rounded-none shadow-none"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
