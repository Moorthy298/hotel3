import { Link } from 'react-router-dom'
import { ArrowLeft, Download, Printer, Receipt } from 'lucide-react'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import { useStoredOrders } from '../../hooks/useStoredOrders'
import { getCustomerTranslations } from '../../customer/translations'
import { useCustomerSession } from '../../customer/useCustomerSession'
import { ROUTES } from '../../routes/routePaths'
import { downloadThermalBillPdf } from '../../utils/billPdf'
import { formatCurrency } from '../../utils/format'
import { Badge, Button, EmptyState } from '../../components/ui'

export function BillPage() {
  const { selectedLanguageCode, latestOrder } = useCustomerSession()
  const { settings } = useRestaurantStore()
  const storedOrders = useStoredOrders()

  const liveOrder = latestOrder
    ? storedOrders.find((o) => o.orderId === latestOrder.orderId) ?? latestOrder
    : null

  const isTamil = selectedLanguageCode === 'ta'
  const t = getCustomerTranslations(selectedLanguageCode)

  if (!liveOrder) {
    return (
      <EmptyState
        icon={<Receipt className="h-6 w-6" />}
        title={t.noOrderFoundTitle}
        description={t.noOrderFoundDescription}
        action={
          <Link to={ROUTES.CUSTOMER.MENU}>
            <Button variant="secondary" size="sm">
              {t.browseMenuButton}
            </Button>
          </Link>
        }
      />
    )
  }

  const gstPercentLabel = `${(liveOrder.gstRate * 100).toFixed(0)}%`

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2 print:hidden">
        <h1 className="font-display text-xl font-bold text-slate-900">{t.billHeaderTitle}</h1>
        <Badge variant={liveOrder.paymentStatus === 'Paid' ? 'success' : 'warning'} dot>
          {liveOrder.paymentStatus}
        </Badge>
      </div>

      {/* 80mm Thermal Receipt Layout */}
      <div className="thermal-receipt-sheet mx-auto w-full max-w-[340px] rounded-2xl border border-slate-200 bg-white p-5 font-mono text-xs text-slate-800 shadow-sm">
        <div className="flex flex-col items-center border-b border-dashed border-slate-300 pb-4 text-center">
          <img
            src={settings.logoUrl}
            alt={settings.name}
            className="mb-2 h-11 w-11 rounded-xl border border-slate-200 object-cover"
          />
          <h2 className="font-display text-base font-extrabold uppercase tracking-wide text-slate-950">
            {settings.name}
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-500">{settings.address}</p>
          <p className="text-[11px] text-slate-500">{settings.phone}</p>
        </div>

        <div className="space-y-1.5 border-b border-dashed border-slate-300 py-3 text-[11px]">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">{t.billNumberLabel}:</span>
            <span className="font-bold text-slate-900">{liveOrder.billNumber}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">{t.orderIdLabel}:</span>
            <span className="font-bold text-slate-900">{liveOrder.orderId}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">{t.selectedTableLabel}:</span>
            <span className="font-bold text-slate-900">{liveOrder.tableNumber}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">{t.dateTimeLabel}:</span>
            <span className="text-right text-slate-900">
              {liveOrder.orderDate} · {liveOrder.orderTime}
            </span>
          </div>
        </div>

        <div className="border-b border-dashed border-slate-300 py-3">
          <table className="w-full border-collapse text-[11px]">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="pb-1.5 font-semibold">{t.itemColumnLabel}</th>
                <th className="pb-1.5 text-right font-semibold">{t.qtyColumnLabel}</th>
                <th className="pb-1.5 text-right font-semibold">{t.rateColumnLabel}</th>
                <th className="pb-1.5 text-right font-semibold">{t.amountColumnLabel}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {liveOrder.items.map((item) => (
                <tr key={item.menuItemId}>
                  <td className="py-1.5 pr-2 font-medium text-slate-900">
                    {isTamil ? item.nameTa : item.nameEn}
                  </td>
                  <td className="py-1.5 text-right tabular-nums">{item.quantity}</td>
                  <td className="py-1.5 text-right tabular-nums">
                    {formatCurrency(item.unitPrice)}
                  </td>
                  <td className="py-1.5 text-right font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(item.itemTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-1.5 border-b border-dashed border-slate-300 py-3 text-[11px]">
          <div className="flex justify-between">
            <span className="text-slate-600">{t.cartSubtotalLabel}</span>
            <span className="tabular-nums">{formatCurrency(liveOrder.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">
              {t.gstLabel} ({gstPercentLabel})
            </span>
            <span className="tabular-nums">{formatCurrency(liveOrder.tax)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-slate-950">
            <span>{t.grandTotalLabel}</span>
            <span className="tabular-nums">{formatCurrency(liveOrder.grandTotal)}</span>
          </div>
        </div>

        <div className="space-y-2 pt-3 text-center text-[11px] text-slate-500">
          <div className="flex items-center justify-between">
            <span>
              {t.orderStatusLabel}:{' '}
              <strong className="text-slate-800">{liveOrder.orderStatus}</strong>
            </span>
            <span>
              {t.paymentStatusLabel}:{' '}
              <strong className="text-amber-700">{liveOrder.paymentStatus}</strong>
            </span>
          </div>
          <p className="pt-1 font-medium text-slate-700">{t.receiptThankYou}</p>
        </div>
      </div>

      <div className="mx-auto max-w-[340px] space-y-2.5 print:hidden">
        <div className="grid grid-cols-2 gap-2.5">
          <Button
            variant="primary"
            size="md"
            leftIcon={<Printer className="h-4 w-4" />}
            onClick={() => window.print()}
          >
            {t.printBillButton}
          </Button>
          <Button
            variant="secondary"
            size="md"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={() => downloadThermalBillPdf(liveOrder)}
          >
            {t.downloadPdfButton}
          </Button>
        </div>

        <Link to={ROUTES.CUSTOMER.MENU} className="block">
          <Button
            variant="outline"
            size="lg"
            fullWidth
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            {t.backToMenuButton}
          </Button>
        </Link>
      </div>
    </div>
  )
}
