import type { CategoryReportRow, DailyRevenuePoint, ReportKpi } from '../types'

export const mockAdminKpis: ReportKpi[] = [
  {
    id: 'kpi-rev',
    label: 'Gross Revenue (Today)',
    value: '$4,285.50',
    changeLabel: '+12.4% vs last Sat',
    trend: 'up',
  },
  {
    id: 'kpi-orders',
    label: 'Total Orders',
    value: '148',
    changeLabel: '+9 orders in last hr',
    trend: 'up',
  },
  {
    id: 'kpi-tables',
    label: 'Table Utilization',
    value: '67%',
    changeLabel: '8 of 12 tables active',
    trend: 'neutral',
  },
  {
    id: 'kpi-prep',
    label: 'Avg. Kitchen Prep',
    value: '15.4 min',
    changeLabel: '-2.1 min below target',
    trend: 'up',
  },
]

export const mockCategoryReports: CategoryReportRow[] = [
  {
    id: 'cr-1',
    categoryName: 'Wood-Fired Mains',
    ordersCount: 68,
    itemsSold: 112,
    revenue: 2145.0,
    sharePercent: 50,
  },
  {
    id: 'cr-2',
    categoryName: 'Artisan Starters',
    ordersCount: 54,
    itemsSold: 86,
    revenue: 1024.5,
    sharePercent: 24,
  },
  {
    id: 'cr-3',
    categoryName: 'Morning Classics',
    ordersCount: 31,
    itemsSold: 44,
    revenue: 562.0,
    sharePercent: 13,
  },
  {
    id: 'cr-4',
    categoryName: 'Patisserie & Desserts',
    ordersCount: 25,
    itemsSold: 32,
    revenue: 342.0,
    sharePercent: 8,
  },
  {
    id: 'cr-5',
    categoryName: 'Craft Beverages',
    ordersCount: 41,
    itemsSold: 56,
    revenue: 212.0,
    sharePercent: 5,
  },
]

export const mockDailyRevenue: DailyRevenuePoint[] = [
  { day: 'Mon', revenue: 2890, orders: 96 },
  { day: 'Tue', revenue: 3120, orders: 108 },
  { day: 'Wed', revenue: 3450, orders: 119 },
  { day: 'Thu', revenue: 3780, orders: 132 },
  { day: 'Fri', revenue: 4620, orders: 164 },
  { day: 'Sat', revenue: 4285, orders: 148 },
]
