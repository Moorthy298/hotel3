import { jsPDF } from 'jspdf'
import type { CounterPaymentTransaction } from '../types'
import { loadRestaurantStore } from './restaurantStore'

function formatInrPlain(amount: number): string {
  return `Rs. ${amount.toFixed(2)}`
}

/**
 * Generates an 80mm thermal PDF receipt after counter payment settlement.
 */
export function downloadFinalReceiptPdf(tx: CounterPaymentTransaction): void {
  const { settings } = loadRestaurantStore()
  const estimatedHeight = Math.max(140, 105 + tx.itemsSnapshot.length * 6)

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [80, estimatedHeight],
  })

  let y = 8
  const centerX = 40

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.text(settings.name.toUpperCase(), centerX, y, { align: 'center' })
  y += 5

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.text(settings.address, centerX, y, { align: 'center' })
  y += 4
  doc.text(`Tel: ${settings.phone}`, centerX, y, { align: 'center' })
  y += 4

  doc.setDrawColor(180)
  doc.line(5, y, 75, y)
  y += 4.5

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.text('FINAL SETTLEMENT RECEIPT', centerX, y, { align: 'center' })
  y += 5

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.text(`Bill No  : ${tx.billNumber}`, 5, y)
  y += 4
  doc.text(`Pay ID   : ${tx.paymentId}`, 5, y)
  y += 4
  doc.text(`Table    : ${tx.tableNumber}`, 5, y)
  y += 4
  doc.text(`Orders   : ${tx.orderIds.join(', ')}`, 5, y, { maxWidth: 70 })
  y += Math.max(4, Math.ceil(tx.orderIds.join(', ').length / 26) * 3.5)
  doc.text(`Paid On  : ${tx.paymentDate} ${tx.paymentTime}`, 5, y)
  y += 3.5

  doc.line(5, y, 75, y)
  y += 4.5

  doc.setFont('helvetica', 'bold')
  doc.text('Item', 5, y)
  doc.text('Qty', 45, y, { align: 'right' })
  doc.text('Rate', 59, y, { align: 'right' })
  doc.text('Amt', 75, y, { align: 'right' })
  y += 2.5
  doc.line(5, y, 75, y)
  y += 4

  doc.setFont('helvetica', 'normal')
  for (const item of tx.itemsSnapshot) {
    const label = item.nameEn.length > 22 ? `${item.nameEn.slice(0, 21)}...` : item.nameEn
    doc.text(label, 5, y)
    doc.text(String(item.quantity), 45, y, { align: 'right' })
    doc.text(item.unitPrice.toFixed(2), 59, y, { align: 'right' })
    doc.text(item.itemTotal.toFixed(2), 75, y, { align: 'right' })
    y += 5
  }

  doc.line(5, y, 75, y)
  y += 4.5

  doc.text('Subtotal', 5, y)
  doc.text(formatInrPlain(tx.subtotal), 75, y, { align: 'right' })
  y += 4.5

  doc.text(`GST (${(tx.gstRate * 100).toFixed(0)}%)`, 5, y)
  doc.text(formatInrPlain(tx.tax), 75, y, { align: 'right' })
  y += 4.5

  doc.setFont('helvetica', 'bold')
  doc.text('GRAND TOTAL', 5, y)
  doc.text(formatInrPlain(tx.grandTotal), 75, y, { align: 'right' })
  y += 5

  doc.setFont('helvetica', 'normal')
  doc.text(`Amount Paid (${tx.paymentMethod})`, 5, y)
  doc.text(formatInrPlain(tx.amountPaid), 75, y, { align: 'right' })
  y += 4.5

  doc.text('Balance Remaining', 5, y)
  doc.text(formatInrPlain(tx.balanceRemaining), 75, y, { align: 'right' })
  y += 4.5

  doc.line(5, y, 75, y)
  y += 4.5
  doc.setFont('helvetica', 'bold')
  doc.text(`STATUS: ${tx.paymentStatus.toUpperCase()}`, centerX, y, { align: 'center' })
  y += 5
  doc.setFont('helvetica', 'normal')
  doc.text('Thank you for dining with us!', centerX, y, { align: 'center' })

  doc.save(`${tx.billNumber}-receipt.pdf`)
}
