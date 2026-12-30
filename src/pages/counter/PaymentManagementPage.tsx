import { useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react'
import { FinalReceiptModal } from '../../counter/FinalReceiptModal'
import { useRestaurantStore } from '../../hooks/useRestaurantStore'
import { useStoredOrders } from '../../hooks/useStoredOrders'
import type { CounterPaymentMethod, CounterPaymentTransaction } from '../../types'
import { cn } from '../../utils/cn'
import { formatCurrency } from '../../utils/format'
import {
  confirmCounterPayment,
  COUNTER_PAYMENT_METHODS,
} from '../../utils/paymentStore'
import { computeAllTablesStatus } from '../../utils/tableStatus'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  FormField,
  Input,
  Modal,
  PageHeader,
  Select,
} from '../../components/ui'

export function PaymentManagementPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { reservedTables } = useRestaurantStore()
  const orders = useStoredOrders()

  const tables = useMemo(
    () => computeAllTablesStatus(orders, reservedTables),
    [orders, reservedTables],
  )

  const paramTable = searchParams.get('table')
  const defaultPendingTable =
    tables.find((t) => t.balanceDue > 0)?.tableNumber ?? 'Table 01'
  const selectedTableNumber = paramTable || defaultPendingTable
  const activeTable =
    tables.find((t) => t.tableNumber === selectedTableNumber) ?? tables[0]

  const [selectedMethod, setSelectedMethod] = useState<CounterPaymentMethod>('Cash')
  const [customTenderAmount, setCustomTenderAmount] = useState<string>('')
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
  const [receiptTx, setReceiptTx] = useState<CounterPaymentTransaction | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const submitLockRef = useRef(false)

  const effectiveTenderAmount =
    customTenderAmount.trim() === ''
      ? activeTable.balanceDue
      : Math.max(0, Number(customTenderAmount) || 0)

  const handleOpenConfirm = () => {
    setErrorMsg(null)
    if (activeTable.balanceDue <= 0) {
      setErrorMsg('No remaining balance due on this table.')
      return
    }
    if (effectiveTenderAmount <= 0 || effectiveTenderAmount > activeTable.balanceDue) {
      setErrorMsg(
        `Enter an amount between ₹0.01 and ${formatCurrency(activeTable.balanceDue)}.`,
      )
      return
    }
    setIsConfirmModalOpen(true)
  }

  const handleConfirmPayment = () => {
    if (submitLockRef.current || activeTable.balanceDue <= 0) return
    submitLockRef.current = true

    const token = `pay-${activeTable.tableNumber}-${activeTable.eligibleOrders.map((o) => o.orderId).join('_')}-${effectiveTenderAmount}-${Date.now()}`
    const tx = confirmCounterPayment({
      tableNumber: activeTable.tableNumber,
      billNumber: activeTable.billNumber,
      eligibleOrders: activeTable.eligibleOrders,
      consolidatedItems: activeTable.consolidatedItems,
      subtotal: activeTable.subtotal,
      gstRate: activeTable.gstRate,
      tax: activeTable.tax,
      grandTotal: activeTable.grandTotal,
      alreadyPaid: activeTable.alreadyPaid,
      tenderAmount: effectiveTenderAmount,
      paymentMethod: selectedMethod,
      submissionToken: token,
    })

    setIsConfirmModalOpen(false)
    setCustomTenderAmount('')
    submitLockRef.current = false

    if (tx) {
      setReceiptTx(tx)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment Management"
        description="Select payment method, enter full or partial tender, and confirm settlement."
      />

      <Card>
        <CardContent className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2 sm:items-end">
          <FormField label="Select Table for Settlement" htmlFor="pay-table-select">
            <Select
              id="pay-table-select"
              value={activeTable.tableNumber}
              onChange={(e) => {
                setSearchParams({ table: e.target.value })
                setCustomTenderAmount('')
                setErrorMsg(null)
              }}
            >
              {tables.map((t) => (
                <option key={t.tableNumber} value={t.tableNumber}>
                  {t.tableNumber} —{' '}
                  {t.balanceDue > 0
                    ? `Due ${formatCurrency(t.balanceDue)} (${t.paymentStatus})`
                    : t.tableStatus}
                </option>
              ))}
            </Select>
          </FormField>

          <div className="flex items-center gap-2 sm:justify-end">
            <Badge variant="neutral">{activeTable.billNumber}</Badge>
            <Badge
              variant={
                activeTable.paymentStatus === 'Paid'
                  ? 'success'
                  : activeTable.paymentStatus === 'Partially Paid'
                    ? 'info'
                    : 'warning'
              }
            >
              {activeTable.paymentStatus === 'None' ? 'No Bill' : activeTable.paymentStatus}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {activeTable.balanceDue <= 0 ? (
        <EmptyState
          icon={<CreditCard className="h-6 w-6" />}
          title={`No outstanding balance on ${activeTable.tableNumber}`}
          description="Select an occupied table with unpaid orders to process a payment."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Payment Method Selection */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <div>
                <CardTitle>Select Payment Method</CardTitle>
                <CardDescription>
                  Selecting a method does not mark payment as paid until confirmed.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {COUNTER_PAYMENT_METHODS.map((method) => {
                  const isSelected = selectedMethod === method
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setSelectedMethod(method)}
                      className={cn(
                        'flex flex-col items-start justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer',
                        isSelected
                          ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/40'
                          : 'border-slate-200 bg-white hover:bg-slate-50',
                      )}
                    >
                      <CreditCard
                        className={cn(
                          'h-4 w-4',
                          isSelected ? 'text-emerald-700' : 'text-slate-400',
                        )}
                      />
                      <span className="mt-3 text-sm font-semibold text-slate-900">{method}</span>
                    </button>
                  )
                })}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
                <FormField
                  label="Amount to Collect (INR)"
                  htmlFor="tender-amount"
                  hint={`Leave blank or enter ${formatCurrency(activeTable.balanceDue)} for full settlement.`}
                >
                  <Input
                    id="tender-amount"
                    type="number"
                    min={1}
                    max={activeTable.balanceDue}
                    step="0.01"
                    placeholder={String(activeTable.balanceDue)}
                    value={customTenderAmount}
                    onChange={(e) => {
                      setCustomTenderAmount(e.target.value)
                      setErrorMsg(null)
                    }}
                  />
                </FormField>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCustomTenderAmount(String((activeTable.balanceDue / 2).toFixed(2)))
                    }
                  >
                    50% Partial
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCustomTenderAmount(String(activeTable.balanceDue))}
                  >
                    Full ({formatCurrency(activeTable.balanceDue)})
                  </Button>
                </div>
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-rose-600">
                  {errorMsg}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Settlement Summary Card */}
          <Card className="lg:col-span-2 h-fit">
            <CardHeader>
              <CardTitle>Settlement Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Table Number</span>
                <span className="font-semibold text-slate-900">{activeTable.tableNumber}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Bill Number</span>
                <span className="font-mono text-xs font-semibold text-slate-900">
                  {activeTable.billNumber}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total Bill Amount</span>
                <span className="tabular-nums">{formatCurrency(activeTable.grandTotal)}</span>
              </div>
              {activeTable.alreadyPaid > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Already Paid</span>
                  <span className="tabular-nums">-{formatCurrency(activeTable.alreadyPaid)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Selected Method</span>
                <Badge variant="info">{selectedMethod}</Badge>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5 font-display text-base font-bold text-slate-950">
                <span>Collecting Now</span>
                <span className="tabular-nums">{formatCurrency(effectiveTenderAmount)}</span>
              </div>

              <Button
                variant="success"
                size="lg"
                fullWidth
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
                onClick={handleOpenConfirm}
              >
                Confirm Payment
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Confirm Payment Dialog */}
      <Modal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        title="Confirm Payment Settlement"
        description="Verify tender details before marking orders as paid."
        footer={
          <>
            <Button variant="outline" onClick={() => setIsConfirmModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="success"
              leftIcon={<ShieldCheck className="h-4 w-4" />}
              onClick={handleConfirmPayment}
            >
              Confirm & Generate Receipt
            </Button>
          </>
        }
      >
        <div className="space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Table</span>
            <span className="font-semibold">{activeTable.tableNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Bill Number</span>
            <span className="font-mono font-semibold">{activeTable.billNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Payment Method</span>
            <Badge variant="info">{selectedMethod}</Badge>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 font-display text-base font-bold">
            <span>Amount Paid Now</span>
            <span className="tabular-nums">{formatCurrency(effectiveTenderAmount)}</span>
          </div>
        </div>
      </Modal>

      <FinalReceiptModal transaction={receiptTx} onClose={() => setReceiptTx(null)} />
    </div>
  )
}
