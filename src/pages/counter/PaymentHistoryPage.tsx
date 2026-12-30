import { useMemo, useState } from 'react'
import { Receipt } from 'lucide-react'
import { FinalReceiptModal } from '../../counter/FinalReceiptModal'
import { useCounterPayments } from '../../hooks/useCounterPayments'
import type { CounterPaymentMethod, CounterPaymentTransaction } from '../../types'
import { formatCurrency } from '../../utils/format'
import { COUNTER_PAYMENT_METHODS } from '../../utils/paymentStore'
import {
  Badge,
  Button,
  DataTable,
  PageHeader,
  Select,
  Tabs,
  type TableColumn,
} from '../../components/ui'

type DatePreset = 'today' | 'week' | 'month'

export function PaymentHistoryPage() {
  const payments = useCounterPayments()
  const [datePreset, setDatePreset] = useState<DatePreset>('month')
  const [methodFilter, setMethodFilter] = useState<'all' | CounterPaymentMethod>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'Paid' | 'Partially Paid'>('all')
  const [selectedTx, setSelectedTx] = useState<CounterPaymentTransaction | null>(null)

  const [nowMs] = useState(() => Date.now())
  const filteredPayments = useMemo(() => {
    const now = new Date(nowMs)
    const todayStr = now.toISOString().slice(0, 10)
    const weekAgo = new Date(now.getTime() - 7 * 86_400_000)

    return payments.filter((p) => {
      if (datePreset === 'today' && p.createdAt.slice(0, 10) !== todayStr) return false
      if (datePreset === 'week' && new Date(p.createdAt) < weekAgo) return false
      if (methodFilter !== 'all' && p.paymentMethod !== methodFilter) return false
      if (statusFilter !== 'all' && p.paymentStatus !== statusFilter) return false
      return true
    })
  }, [payments, datePreset, methodFilter, statusFilter, nowMs])

  const columns: TableColumn<CounterPaymentTransaction>[] = [
    {
      key: 'paymentId',
      header: 'Payment ID',
      render: (row) => <span className="font-mono font-bold text-slate-900">{row.paymentId}</span>,
    },
    {
      key: 'billNumber',
      header: 'Bill Number',
      render: (row) => <span className="font-mono text-xs text-slate-700">{row.billNumber}</span>,
    },
    {
      key: 'tableNumber',
      header: 'Table',
      render: (row) => <Badge variant="neutral">{row.tableNumber}</Badge>,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-slate-900 tabular-nums">
          {formatCurrency(row.amountPaid)}
        </span>
      ),
    },
    {
      key: 'method',
      header: 'Payment Method',
      render: (row) => <Badge variant="info">{row.paymentMethod}</Badge>,
    },
    {
      key: 'status',
      header: 'Payment Status',
      render: (row) => (
        <Badge variant={row.paymentStatus === 'Paid' ? 'success' : 'info'} dot>
          {row.paymentStatus}
        </Badge>
      ),
    },
    {
      key: 'dateTime',
      header: 'Date & Time',
      render: (row) => (
        <span className="text-xs text-slate-500">
          {row.paymentDate} · {row.paymentTime}
        </span>
      ),
    },
    {
      key: 'receipt',
      header: 'Receipt',
      align: 'right',
      render: (row) => (
        <Button
          variant="outline"
          size="sm"
          leftIcon={<Receipt className="h-3.5 w-3.5" />}
          onClick={() => setSelectedTx(row)}
        >
          Receipt
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment History"
        description="Complete log of settled full and partial counter transactions."
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          items={[
            { id: 'today', label: 'Today' },
            { id: 'week', label: 'This Week' },
            { id: 'month', label: 'This Month' },
          ]}
          activeId={datePreset}
          onChange={(id) => setDatePreset(id as DatePreset)}
        />

        <div className="flex flex-wrap gap-2">
          <Select
            aria-label="Filter by payment method"
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value as 'all' | CounterPaymentMethod)}
            className="w-40"
          >
            <option value="all">All Methods</option>
            {COUNTER_PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter by payment status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'Paid' | 'Partially Paid')
            }
            className="w-40"
          >
            <option value="all">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Partially Paid">Partially Paid</option>
          </Select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredPayments}
        keyExtractor={(row) => row.id}
        emptyTitle="No payment transactions yet"
        emptyDescription="Confirmed payments from Payment Management will appear here."
      />

      <FinalReceiptModal transaction={selectedTx} onClose={() => setSelectedTx(null)} />
    </div>
  )
}

