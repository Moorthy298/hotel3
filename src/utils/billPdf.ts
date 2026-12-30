import { jsPDF } from 'jspdf'
import { restaurantConfig } from '../config/restaurantConfig'
import type { CustomerOrderRecord } from '../types'

function formatInrPlain(amount: number): string {
  return `Rs. ${amount.toFixed(2)}`
}

/**
 * Generates an 80mm thermal-formatted PDF receipt for the given order.
 */
export function downloadThermalBillPdf(order: CustomerOrderRecord): void {
  const lineHeight = 5
  const estimatedHeight = Math.max(125, 88 + order.items.length * 8)

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [80, estimatedHeight],
  })

  let y = 8
  const centerX = 40

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.text(restaurantConfig.name.toUpperCase(), centerX, y, { align: 'center' })
  y += 5

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.text(restaurantConfig.address, centerX, y, { align: 'center' })
  y += 4
  doc.text(`Tel: ${restaurantConfig.phone}`, centerX, y, { align: 'center' })
  y += 4

  doc.setDrawColor(180)
  doc.line(5, y, 75, y)
  y += 4.5

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.text('TAX INVOICE / GUEST BILL', centerX, y, { align: 'center' })
  y += 5

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.text(`Bill No : ${order.billNumber}`, 5, y)
  y += 4
  doc.text(`Order ID: ${order.orderId}`, 5, y)
  y += 4
  doc.text(`Table   : ${order.tableNumber}`, 5, y)
  y += 4
  doc.text(`Date    : ${order.orderDate} ${order.orderTime}`, 5, y)
  y += 3.5

  doc.line(5, y, 75, y)
  y += 4.5

  // Table headers
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.5)
  doc.text('Item', 5, y)
  doc.text('Qty', 45, y, { align: 'right' })
  doc.text('Rate', 59, y, { align: 'right' })
  doc.text('Amt', 75, y, { align: 'right' })
  y += 2.5
  doc.line(5, y, 75, y)
  y += 4

  doc.setFont('helvetica', 'normal')
  for (const item of order.items) {
    const label = item.nameEn.length > 22 ? `${item.nameEn.slice(0, 21)}...` : item.nameEn
    doc.text(label, 5, y)
    doc.text(String(item.quantity), 45, y, { align: 'right' })
    doc.text(item.unitPrice.toFixed(2), 59, y, { align: 'right' })
    doc.text(item.itemTotal.toFixed(2), 75, y, { align: 'right' })
    y += lineHeight
  }

  doc.line(5, y, 75, y)
  y += 4.5

  doc.text('Subtotal', 5, y)
  doc.text(formatInrPlain(order.subtotal), 75, y, { align: 'right' })
  y += 4.5

  const gstPct = `${(order.gstRate * 100).toFixed(0)}%`
  doc.text(`GST (${gstPct})`, 5, y)
  doc.text(formatInrPlain(order.tax), 75, y, { align: 'right' })
  y += 4.5

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  doc.text('GRAND TOTAL', 5, y)
  doc.text(formatInrPlain(order.grandTotal), 75, y, { align: 'right' })
  y += 5

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.line(5, y, 75, y)
  y += 4.5
  doc.text(`Order Status: ${order.orderStatus}   Payment: ${order.paymentStatus}`, centerX, y, {
    align: 'center',
  })
  y += 5
  doc.text('Thank you for dining with Prakash Restaurant!', centerX, y, { align: 'center' })

  doc.save(`${order.orderId}-bill.pdf`)
}
