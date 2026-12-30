import { jsPDF } from 'jspdf'
import type { ComputedSalesReport } from './reportAnalytics'

export function downloadSalesReportCsv(report: ComputedSalesReport, restaurantName: string): void {
  const rows: string[] = [
    ['Restaurant', restaurantName].join(','),
    ['Total Orders', String(report.totalOrders)].join(','),
    ['Total Revenue (INR)', report.totalRevenue.toFixed(2)].join(','),
    ['Average Order Value (INR)', report.averageOrderValue.toFixed(2)].join(','),
    ['Veg Sales (INR)', report.vegSales.toFixed(2)].join(','),
    ['Non-Veg Sales (INR)', report.nonVegSales.toFixed(2)].join(','),
    ['Breakfast Sales (INR)', report.breakfastSales.toFixed(2)].join(','),
    ['Lunch Sales (INR)', report.lunchSales.toFixed(2)].join(','),
    ['Dinner Sales (INR)', report.dinnerSales.toFixed(2)].join(','),
    '',
    'Order ID,Date,Time,Table,Meal,Items,Subtotal,Tax,Grand Total,Status,Payment',
    ...report.filteredOrders.map((o) =>
      [
        o.orderId,
        `"${o.orderDate}"`,
        `"${o.orderTime}"`,
        `"${o.tableNumber}"`,
        o.mealType,
        o.totalItems,
        o.subtotal.toFixed(2),
        o.tax.toFixed(2),
        o.grandTotal.toFixed(2),
        o.orderStatus,
        o.paymentStatus,
      ].join(','),
    ),
  ]

  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `prakash-restaurant-sales-report.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function downloadSalesReportPdf(report: ComputedSalesReport, restaurantName: string): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  let y = 16

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text(`${restaurantName} — Sales Report`, 14, y)
  y += 7

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, 14, y)
  y += 8

  doc.setDrawColor(200)
  doc.line(14, y, 196, y)
  y += 7

  const summaryLines = [
    `Total Orders: ${report.totalOrders}`,
    `Total Revenue: Rs. ${report.totalRevenue.toFixed(2)}`,
    `Average Order Value: Rs. ${report.averageOrderValue.toFixed(2)}`,
    `Veg Sales: Rs. ${report.vegSales.toFixed(2)} | Non-Veg Sales: Rs. ${report.nonVegSales.toFixed(2)}`,
    `Breakfast: Rs. ${report.breakfastSales.toFixed(2)} | Lunch: Rs. ${report.lunchSales.toFixed(2)} | Dinner: Rs. ${report.dinnerSales.toFixed(2)}`,
    `Most Ordered: ${report.mostOrderedFood ? `${report.mostOrderedFood.name} (${report.mostOrderedFood.quantity})` : 'N/A'}`,
  ]

  for (const line of summaryLines) {
    doc.text(line, 14, y)
    y += 6
  }

  y += 4
  doc.setFont('helvetica', 'bold')
  doc.text('Order Breakdown', 14, y)
  y += 6

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  for (const order of report.filteredOrders.slice(0, 28)) {
    doc.text(
      `${order.orderId}  |  ${order.tableNumber}  |  ${order.mealType.toUpperCase()}  |  Rs. ${order.grandTotal.toFixed(2)}  |  ${order.orderStatus} / ${order.paymentStatus}`,
      14,
      y,
    )
    y += 5.5
  }

  doc.save('prakash-restaurant-sales-report.pdf')
}
