export interface ReportKpi {
  id: string
  label: string
  value: string
  changeLabel: string
  trend: 'up' | 'down' | 'neutral'
}

export interface CategoryReportRow {
  id: string
  categoryName: string
  ordersCount: number
  itemsSold: number
  revenue: number
  sharePercent: number
}

export interface DailyRevenuePoint {
  day: string
  revenue: number
  orders: number
}
