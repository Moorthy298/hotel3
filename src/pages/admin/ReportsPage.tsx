import { useMemo, useState } from 'react'
import { Download, FileSpreadsheet } from 'lucide-react'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import { useStoredOrders } from '../../hooks/useStoredOrders'
import { SimpleBarChart } from '../../admin/SimpleBarChart'
import { formatCurrency } from '../../utils/format'
import {
  computeSalesReport,
  filterOrdersByRange,
  type ReportRangePreset,
} from '../../utils/reportAnalytics'
import { downloadSalesReportCsv, downloadSalesReportPdf } from '../../utils/reportExport'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  PageHeader,
  StatCard,
  Tabs,
} from '../../components/ui'

export function ReportsPage() {
  const { settings, foods } = useRestaurantStore()
  const orders = useStoredOrders()
  const [rangePreset, setRangePreset] = useState<ReportRangePreset>('month')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')

  const filteredOrders = useMemo(
    () => filterOrdersByRange(orders, rangePreset, customStart, customEnd),
    [orders, rangePreset, customStart, customEnd],
  )

  const report = useMemo(
    () => computeSalesReport(filteredOrders, foods),
    [filteredOrders, foods],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales Reports"
        description="Calculated directly from stored mock & customer orders."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              leftIcon={<FileSpreadsheet className="h-4 w-4" />}
              onClick={() => downloadSalesReportCsv(report, settings.name)}
            >
              Download CSV
            </Button>
            <Button
              variant="primary"
              leftIcon={<Download className="h-4 w-4" />}
              onClick={() => downloadSalesReportPdf(report, settings.name)}
            >
              Download PDF
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          items={[
            { id: 'today', label: 'Today' },
            { id: 'week', label: 'This Week' },
            { id: 'month', label: 'This Month' },
            { id: 'custom', label: 'Custom Range' },
          ]}
          activeId={rangePreset}
          onChange={(id) => setRangePreset(id as ReportRangePreset)}
        />

        {rangePreset === 'custom' && (
          <div className="flex items-center gap-2">
            <Input
              type="date"
              aria-label="Start date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="h-9 w-40 text-xs"
            />
            <span className="text-xs text-slate-400">to</span>
            <Input
              type="date"
              aria-label="End date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="h-9 w-40 text-xs"
            />
          </div>
        )}
      </div>

      {/* Report Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total Revenue" value={formatCurrency(report.totalRevenue)} />
        <StatCard label="Total Orders" value={String(report.totalOrders)} />
        <StatCard label="Average Order Value" value={formatCurrency(report.averageOrderValue)} />
        <StatCard
          label="Most Ordered Food"
          value={report.mostOrderedFood?.name ?? '—'}
          changeLabel={
            report.mostOrderedFood ? `${report.mostOrderedFood.quantity} sold` : undefined
          }
        />
        <StatCard
          label="Least Ordered Food"
          value={report.leastOrderedFood?.name ?? '—'}
          changeLabel={
            report.leastOrderedFood ? `${report.leastOrderedFood.quantity} sold` : undefined
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Veg Sales" value={formatCurrency(report.vegSales)} />
        <StatCard label="Non-Veg Sales" value={formatCurrency(report.nonVegSales)} />
        <StatCard label="Breakfast Sales" value={formatCurrency(report.breakfastSales)} />
        <StatCard label="Lunch Sales" value={formatCurrency(report.lunchSales)} />
        <StatCard label="Dinner Sales" value={formatCurrency(report.dinnerSales)} />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Daily Revenue & Order Trends</CardTitle>
              <CardDescription>Revenue grouped by stored order dates</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <SimpleBarChart
              data={report.dailySeries.map((d) => ({
                label: d.label,
                value: d.revenue,
                subLabel: `${d.orders} orders`,
                accentClass: 'bg-indigo-600',
              }))}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Meal-Wise Sales</CardTitle>
              <CardDescription>Breakfast, Lunch & Dinner comparison</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <SimpleBarChart
              data={[
                { label: 'Breakfast', value: report.breakfastSales, accentClass: 'bg-amber-500' },
                { label: 'Lunch', value: report.lunchSales, accentClass: 'bg-emerald-600' },
                { label: 'Dinner', value: report.dinnerSales, accentClass: 'bg-rose-500' },
              ]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Food-Wise Sales</CardTitle>
              <CardDescription>Revenue per ordered food item</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <SimpleBarChart
              data={report.foodBreakdown.slice(0, 6).map((f) => ({
                label: f.name,
                value: f.revenue,
                subLabel: `${f.quantity} qty`,
                accentClass: 'bg-sky-600',
              }))}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Veg vs Non-Veg Sales</CardTitle>
              <CardDescription>Dietary revenue split across orders</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <SimpleBarChart
              data={[
                { label: 'Veg Sales', value: report.vegSales, accentClass: 'bg-emerald-600' },
                { label: 'Non-Veg Sales', value: report.nonVegSales, accentClass: 'bg-rose-600' },
              ]}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
