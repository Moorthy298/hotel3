import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, Clock, Receipt } from 'lucide-react'
import { useStoredOrders } from '../../hooks/useStoredOrders'
import { getCustomerTranslations } from '../../customer/translations'
import { useCustomerSession } from '../../customer/useCustomerSession'
import { ROUTES } from '../../routes/routePaths'
import { formatCurrency } from '../../utils/format'
import { Badge, Button, Card, CardContent, EmptyState } from '../../components/ui'

const REDIRECT_SECONDS = 3

export function OrderConfirmationPage() {
  const navigate = useNavigate()
  const { selectedLanguageCode, latestOrder } = useCustomerSession()
  const storedOrders = useStoredOrders()
  const [secondsLeft, setSecondsLeft] = useState<number>(REDIRECT_SECONDS)

  const liveOrder = latestOrder
    ? storedOrders.find((o) => o.orderId === latestOrder.orderId) ?? latestOrder
    : null

  const isTamil = selectedLanguageCode === 'ta'
  const t = getCustomerTranslations(selectedLanguageCode)

  useEffect(() => {
    if (!liveOrder) return

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval)
          navigate(ROUTES.CUSTOMER.BILL, { replace: true })
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => window.clearInterval(interval)
  }, [liveOrder, navigate])

  if (!liveOrder) {
    return (
      <EmptyState
        icon={<CheckCircle2 className="h-6 w-6" />}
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

  return (
    <div className="space-y-5">
      <Card className="border-brand-success/40 bg-brand-success-soft">
        <CardContent className="flex flex-col items-center space-y-3 p-6 text-center">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-brand-success/35" />
            <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-brand-success text-slate-950 shadow-md">
              <CheckCircle2 className="h-8 w-8" />
            </span>
          </div>

          <Badge variant="success">{liveOrder.orderStatus}</Badge>

          <h1 className="font-display text-xl font-extrabold tracking-tight text-slate-900">
            {t.orderPlacedHeading}
          </h1>

          <p className="max-w-xs text-sm text-slate-600">{t.orderPlacedMessage}</p>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-success/40 bg-white px-3 py-1 text-xs font-medium text-emerald-900">
            <Clock className="h-3.5 w-3.5 animate-spin" />
            <span>
              {t.redirectingToBillLabel} <strong>{secondsLeft}s</strong>...
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 p-4 text-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <span className="text-slate-500">{t.orderIdLabel}</span>
            <span className="font-mono font-bold text-slate-900">{liveOrder.orderId}</span>
          </div>
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <span className="text-slate-500">{t.selectedTableLabel}</span>
            <span className="font-semibold text-slate-900">{liveOrder.tableNumber}</span>
          </div>
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <span className="text-slate-500">{t.orderStatusLabel}</span>
            <Badge variant="warning" dot>
              {liveOrder.orderStatus}
            </Badge>
          </div>

          <div className="space-y-2 pt-1">
            {liveOrder.items.map((item) => (
              <div key={item.menuItemId} className="flex items-center justify-between text-xs">
                <span className="text-slate-700">
                  {item.quantity} × {isTamil ? item.nameTa : item.nameEn}
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(item.itemTotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 font-display text-base font-bold text-slate-900">
            <span>{t.grandTotalLabel}</span>
            <span className="tabular-nums">{formatCurrency(liveOrder.grandTotal)}</span>
          </div>
        </CardContent>
      </Card>

      <Link to={ROUTES.CUSTOMER.BILL} className="block">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          leftIcon={<Receipt className="h-4 w-4" />}
        >
          {t.viewBillNowButton}
        </Button>
      </Link>
    </div>
  )
}


