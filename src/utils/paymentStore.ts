import { RESTAURANT_TIMEZONE } from '../data/mealSchedules'
import type {
  CounterPaymentMethod,
  CounterPaymentTransaction,
  CustomerOrderItem,
  CustomerOrderRecord,
} from '../types'
import { getStoredCustomerOrders, ORDERS_UPDATED_EVENT } from './orderStore'

const PAYMENTS_STORAGE_KEY = 'temple_city_counter_payments_v1'
const ORDERS_STORAGE_KEY = 'temple_city_customer_orders_v1'
export const PAYMENTS_UPDATED_EVENT = 'temple-city-payments-updated'

const processedPaymentTokens = new Map<string, CounterPaymentTransaction>()

export const COUNTER_PAYMENT_METHODS: CounterPaymentMethod[] = [
  'Cash',
  'UPI',
  'Google Pay',
  'PhonePe',
  'Debit Card',
  'Credit Card',
]

const SEEDED_COUNTER_PAYMENTS: CounterPaymentTransaction[] = [
  {
    id: 'seed-pay-001',
    paymentId: 'PAY-20261219-001',
    billNumber: 'BILL-20261219-001',
    tableNumber: 'Table 02',
    orderIds: ['TC-20261219-001'],
    itemsSnapshot: [
      {
        menuItemId: 'brk-idly',
        nameEn: 'Idly',
        nameTa: 'இட்லி',
        quantity: 3,
        unitPrice: 30,
        itemTotal: 90,
      },
      {
        menuItemId: 'brk-pongal',
        nameEn: 'Pongal',
        nameTa: 'பொங்கல்',
        quantity: 2,
        unitPrice: 50,
        itemTotal: 100,
      },
    ],
    subtotal: 190,
    gstRate: 0,
    tax: 0,
    grandTotal: 190,
    amountPaid: 190,
    balanceRemaining: 0,
    paymentMethod: 'Cash',
    paymentStatus: 'Paid',
    paymentDate: '19 Dec 2026',
    paymentTime: '09:10:00 AM',
    createdAt: '2026-12-19T03:40:00.000Z',
  },
  {
    id: 'seed-pay-002',
    paymentId: 'PAY-20261218-002',
    billNumber: 'BILL-20261219-004',
    tableNumber: 'Table 14',
    orderIds: ['TC-20261219-004'],
    itemsSnapshot: [
      {
        menuItemId: 'lch-mutton-biryani',
        nameEn: 'Mutton Biryani',
        nameTa: 'மட்டன் பிரியாணி',
        quantity: 2,
        unitPrice: 250,
        itemTotal: 500,
      },
      {
        menuItemId: 'din-tandoori',
        nameEn: 'Tandoori',
        nameTa: 'தந்தூரி',
        quantity: 1,
        unitPrice: 240,
        itemTotal: 240,
      },
    ],
    subtotal: 740,
    gstRate: 0,
    tax: 0,
    grandTotal: 740,
    amountPaid: 740,
    balanceRemaining: 0,
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    paymentDate: '18 Dec 2026',
    paymentTime: '09:05:00 PM',
    createdAt: '2026-12-18T15:35:00.000Z',
  },
]

function getKolkataDateTimeParts(date: Date = new Date()): {
  compactDate: string
  paymentDate: string
  paymentTime: string
} {
  const dateParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: RESTAURANT_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)

  const compactDate = dateParts.replace(/-/g, '')

  const paymentDate = new Intl.DateTimeFormat('en-IN', {
    timeZone: RESTAURANT_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)

  const paymentTime = new Intl.DateTimeFormat('en-IN', {
    timeZone: RESTAURANT_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
    .format(date)
    .toUpperCase()

  return { compactDate, paymentDate, paymentTime }
}

export function getStoredCounterPayments(): CounterPaymentTransaction[] {
  if (typeof window === 'undefined') return SEEDED_COUNTER_PAYMENTS
  try {
    const raw = window.localStorage.getItem(PAYMENTS_STORAGE_KEY)
    if (!raw) {
      window.localStorage.setItem(
        PAYMENTS_STORAGE_KEY,
        JSON.stringify(SEEDED_COUNTER_PAYMENTS),
      )
      return SEEDED_COUNTER_PAYMENTS
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : SEEDED_COUNTER_PAYMENTS
  } catch {
    return SEEDED_COUNTER_PAYMENTS
  }
}

export interface ConfirmCounterPaymentInput {
  tableNumber: string
  billNumber: string
  eligibleOrders: CustomerOrderRecord[]
  consolidatedItems: CustomerOrderItem[]
  subtotal: number
  gstRate: number
  tax: number
  grandTotal: number
  alreadyPaid: number
  tenderAmount: number
  paymentMethod: CounterPaymentMethod
  submissionToken?: string
}

export function confirmCounterPayment(
  input: ConfirmCounterPaymentInput,
): CounterPaymentTransaction | null {
  if (input.submissionToken && processedPaymentTokens.has(input.submissionToken)) {
    return processedPaymentTokens.get(input.submissionToken)!
  }

  if (input.eligibleOrders.length === 0) return null

  const balanceBefore = Math.max(0, Number((input.grandTotal - input.alreadyPaid).toFixed(2)))
  if (balanceBefore <= 0) return null

  const amountPaidNow = Math.min(
    balanceBefore,
    Math.max(0.01, Number(input.tenderAmount.toFixed(2))),
  )
  const balanceRemaining = Math.max(0, Number((balanceBefore - amountPaidNow).toFixed(2)))
  const isFullSettlement = balanceRemaining <= 0.009

  const existingPayments = getStoredCounterPayments()
  const { compactDate, paymentDate, paymentTime } = getKolkataDateTimeParts()
  const seq = String(existingPayments.length + 1).padStart(3, '0')
  const paymentId = `PAY-${compactDate}-${seq}`

  const transaction: CounterPaymentTransaction = {
    id: `cpay-${Date.now()}-${seq}`,
    paymentId,
    billNumber: input.billNumber,
    tableNumber: input.tableNumber,
    orderIds: input.eligibleOrders.map((o) => o.orderId),
    itemsSnapshot: input.consolidatedItems,
    subtotal: input.subtotal,
    gstRate: input.gstRate,
    tax: input.tax,
    grandTotal: input.grandTotal,
    amountPaid: amountPaidNow,
    balanceRemaining: isFullSettlement ? 0 : balanceRemaining,
    paymentMethod: input.paymentMethod,
    paymentStatus: isFullSettlement ? 'Paid' : 'Partially Paid',
    paymentDate,
    paymentTime,
    createdAt: new Date().toISOString(),
  }

  const nextPayments = [transaction, ...existingPayments]

  const eligibleOrderIdSet = new Set(input.eligibleOrders.map((o) => o.orderId))
  const allOrders = getStoredCustomerOrders()
  let remainingToAllocate = amountPaidNow

  const updatedOrders = allOrders.map((ord) => {
    if (!eligibleOrderIdSet.has(ord.orderId)) return ord

    if (isFullSettlement) {
      return {
        ...ord,
        paidAmount: ord.grandTotal,
        paymentStatus: 'Paid' as const,
      }
    }

    const prevPaid = ord.paidAmount ?? 0
    const orderDue = Math.max(0, ord.grandTotal - prevPaid)
    const applied = Math.min(orderDue, remainingToAllocate)
    remainingToAllocate = Number((remainingToAllocate - applied).toFixed(2))

    return {
      ...ord,
      paidAmount: Number((prevPaid + applied).toFixed(2)),
      paymentStatus: 'Partially Paid' as const,
    }
  })

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify(nextPayments))
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders))
      window.dispatchEvent(new CustomEvent(PAYMENTS_UPDATED_EVENT))
      window.dispatchEvent(new CustomEvent(ORDERS_UPDATED_EVENT))
    } catch {
      // Ignore storage errors
    }
  }

  if (input.submissionToken) {
    processedPaymentTokens.set(input.submissionToken, transaction)
  }

  return transaction
}
