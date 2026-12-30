import { Download, Printer } from 'lucide-react'
import { useRestaurantStore } from '../hooks/useRestaurantStore'
import type { CounterPaymentTransaction } from '../types'
import { downloadFinalReceiptPdf } from '../utils/finalReceiptPdf'
import { formatCurrency } from '../utils/format'
import { Badge, Button, Modal } from '../components/ui'

export interface FinalReceiptModalProps {
  transaction: CounterPaymentTransaction | null
  onClose: () => void
}

export function FinalReceiptModal({ transaction, onClose }: FinalReceiptModalProps) {
  const { settings } = useRestaurantStore()

  if (!transaction) return null

  return (
    <Modal
      isOpen={Boolean(transaction)}
      onClose={onClose}
      title="Final Settlement Receipt"
      description={`${transaction.billNumber} · ${transaction.tableNumber}`}
      maxWidthClass="max-w-md"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2 print:hidden">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <div className="flex gap-2">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Printer className="h-4 w-4" />}
              onClick={() => window.print()}
            >
              Print Receipt
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download className="h-4 w-4" />}
              onClick={() => downloadFinalReceiptPdf(transaction)}
            >
              Download PDF
            </Button>
          </div>
        </div>
      }
    >
      <div className="thermal-receipt-sheet mx-auto w-full max-w-[320px] rounded-xl border border-dashed border-slate-300 bg-white p-4 font-mono text-xs text-slate-800">
        <div className="flex flex-col items-center border-b border-dashed border-slate-300 pb-3 text-center">
          <img
            src={settings.logoUrl}
            alt={settings.name}
            className="mb-1.5 h-10 w-10 rounded-xl border border-slate-200 object-cover"
          />
          <h3 className="font-display text-sm font-extrabold uppercase text-slate-950">
            {settings.name}
          </h3>
          <p className="text-[10px] text-slate-500">{settings.address}</p>
          <p className="text-[10px] text-slate-500">{settings.phone}</p>
        </div>

        <div className="space-y-1 border-b border-dashed border-slate-300 py-2.5 text-[11px]">
          <div className="flex justify-between">
            <span className="text-slate-500">Bill No:</span>
            <span className="font-bold text-slate-900">{transaction.billNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Payment ID:</span>
            <span className="font-bold text-slate-900">{transaction.paymentId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Table:</span>
            <span className="font-bold text-slate-900">{transaction.tableNumber}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500 shrink-0">Orders:</span>
            <span className="text-right font-medium text-slate-900">
              {transaction.orderIds.join(', ')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Paid At:</span>
            <span>
              {transaction.paymentDate} · {transaction.paymentTime}
            </span>
          </div>
        </div>

        <div className="border-b border-dashed border-slate-300 py-2.5">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="pb-1">Item</th>
                <th className="pb-1 text-right">Qty</th>
                <th className="pb-1 text-right">Rate</th>
                <th className="pb-1 text-right">Amt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transaction.itemsSnapshot.map((item, idx) => (
                <tr key={`${item.menuItemId}-${idx}`}>
                  <td className="py-1 pr-2 font-medium text-slate-900">{item.nameEn}</td>
                  <td className="py-1 text-right tabular-nums">{item.quantity}</td>
                  <td className="py-1 text-right tabular-nums">
                    {formatCurrency(item.unitPrice)}
                  </td>
                  <td className="py-1 text-right font-semibold tabular-nums">
                    {formatCurrency(item.itemTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-1 border-b border-dashed border-slate-300 py-2.5 text-[11px]">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatCurrency(transaction.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>GST ({(transaction.gstRate * 100).toFixed(0)}%)</span>
            <span className="tabular-nums">{formatCurrency(transaction.tax)}</span>
          </div>
          <div className="flex justify-between font-bold text-slate-950 text-xs pt-1">
            <span>Grand Total</span>
            <span className="tabular-nums">{formatCurrency(transaction.grandTotal)}</span>
          </div>
          <div className="flex justify-between text-emerald-700 font-semibold">
            <span>Amount Paid ({transaction.paymentMethod})</span>
            <span className="tabular-nums">{formatCurrency(transaction.amountPaid)}</span>
          </div>
          <div className="flex justify-between">
            <span>Balance</span>
            <span className="tabular-nums">{formatCurrency(transaction.balanceRemaining)}</span>
          </div>
        </div>

        <div className="pt-2.5 text-center">
          <Badge variant={transaction.paymentStatus === 'Paid' ? 'success' : 'info'}>
            {transaction.paymentStatus}
          </Badge>
        </div>
      </div>
    </Modal>
  )
}
