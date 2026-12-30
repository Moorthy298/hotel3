import { RESTAURANT_TIMEZONE } from '../data/mealSchedules'
import type {
  CustomerOrderItem,
  CustomerOrderRecord,
  CustomerOrderStatus,
  MealType,
} from '../types'
import { calculateCartSummary, calculateItemSubtotal } from './cart'
import { loadRestaurantStore } from './restaurantStore'

const ORDERS_STORAGE_KEY = 'temple_city_customer_orders_v1'
const LATEST_ORDER_ID_KEY = 'temple_city_latest_order_id'
export const ORDERS_UPDATED_EVENT = 'temple-city-orders-updated'

const processedSubmissionTokens = new Map<string, CustomerOrderRecord>()

const SEEDED_MOCK_ORDERS: CustomerOrderRecord[] = [
  {
    id: 'seed-ord-001',
    orderId: 'TC-20261219-001',
    billNumber: 'BILL-20261219-001',
    tableNumber: 'Table 02',
    selectedLanguage: 'en',
    mealType: 'breakfast',
    items: [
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
    totalItems: 5,
    subtotal: 190,
    gstRate: 0,
    tax: 0,
    grandTotal: 190,
    orderDate: '19 Dec 2026',
    orderTime: '08:45:12 AM',
    orderStatus: 'Served',
    paymentStatus: 'Paid',
    createdAt: '2026-12-19T03:15:12.000Z',
  },
  {
    id: 'seed-ord-002',
    orderId: 'TC-20261219-002',
    billNumber: 'BILL-20261219-002',
    tableNumber: 'Table 08',
    selectedLanguage: 'ta',
    mealType: 'lunch',
    items: [
      {
        menuItemId: 'lch-chicken-biryani',
        nameEn: 'Chicken Biryani',
        nameTa: 'சிக்கன் பிரியாணி',
        quantity: 2,
        unitPrice: 180,
        itemTotal: 360,
      },
      {
        menuItemId: 'lch-chicken-65',
        nameEn: 'Chicken 65',
        nameTa: 'சிக்கன் 65',
        quantity: 1,
        unitPrice: 140,
        itemTotal: 140,
      },
    ],
    totalItems: 3,
    subtotal: 500,
    gstRate: 0,
    tax: 0,
    grandTotal: 500,
    specialInstructions: 'Less spicy for biryani',
    orderDate: '19 Dec 2026',
    orderTime: '12:18:40 PM',
    orderStatus: 'Pending',
    paymentStatus: 'Unpaid',
    createdAt: '2026-12-19T06:48:40.000Z',
  },
  {
    id: 'seed-ord-003',
    orderId: 'TC-20261219-003',
    billNumber: 'BILL-20261219-003',
    tableNumber: 'Table 12',
    selectedLanguage: 'en',
    mealType: 'lunch',
    items: [
      {
        menuItemId: 'lch-full-meals',
        nameEn: 'Full Meals',
        nameTa: 'முழு சாப்பாடு',
        quantity: 2,
        unitPrice: 140,
        itemTotal: 280,
      },
      {
        menuItemId: 'lch-gobi-65',
        nameEn: 'Gobi 65',
        nameTa: 'கோபி 65',
        quantity: 1,
        unitPrice: 120,
        itemTotal: 120,
      },
    ],
    totalItems: 3,
    subtotal: 400,
    gstRate: 0,
    tax: 0,
    grandTotal: 400,
    orderDate: '19 Dec 2026',
    orderTime: '01:05:10 PM',
    orderStatus: 'Preparing',
    paymentStatus: 'Unpaid',
    createdAt: '2026-12-19T07:35:10.000Z',
  },
  {
    id: 'seed-ord-004',
    orderId: 'TC-20261219-004',
    billNumber: 'BILL-20261219-004',
    tableNumber: 'Table 14',
    selectedLanguage: 'en',
    mealType: 'dinner',
    items: [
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
    totalItems: 3,
    subtotal: 740,
    gstRate: 0,
    tax: 0,
    grandTotal: 740,
    orderDate: '18 Dec 2026',
    orderTime: '08:20:00 PM',
    orderStatus: 'Served',
    paymentStatus: 'Paid',
    createdAt: '2026-12-18T14:50:00.000Z',
  },
]

function getKolkataDateTimeParts(date: Date = new Date()): {
  compactDate: string
  orderDate: string
  orderTime: string
} {
  const dateParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: RESTAURANT_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)

  const compactDate = dateParts.replace(/-/g, '')

  const orderDate = new Intl.DateTimeFormat('en-IN', {
    timeZone: RESTAURANT_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)

  const orderTime = new Intl.DateTimeFormat('en-IN', {
    timeZone: RESTAURANT_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
    .format(date)
    .toUpperCase()

  return { compactDate, orderDate, orderTime }
}

export function getStoredCustomerOrders(): CustomerOrderRecord[] {
  if (typeof window === 'undefined') return SEEDED_MOCK_ORDERS
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY)
    if (!raw) {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(SEEDED_MOCK_ORDERS))
      return SEEDED_MOCK_ORDERS
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : SEEDED_MOCK_ORDERS
  } catch {
    return SEEDED_MOCK_ORDERS
  }
}

export function getLatestCustomerOrder(): CustomerOrderRecord | null {
  if (typeof window === 'undefined') return null
  try {
    const latestId = window.sessionStorage.getItem(LATEST_ORDER_ID_KEY)
    if (!latestId) return null
    const orders = getStoredCustomerOrders()
    return orders.find((o) => o.orderId === latestId) ?? null
  } catch {
    return null
  }
}

export interface CreateCustomerOrderInput {
  tableNumber: string
  selectedLanguage: string
  mealType: MealType | 'closed'
  items: Array<{
    menuItemId: string
    nameEn: string
    nameTa: string
    quantity: number
    unitPrice: number
  }>
  specialInstructions?: string
  submissionToken?: string
}

export function createCustomerOrder(
  input: CreateCustomerOrderInput,
): CustomerOrderRecord {
  if (input.submissionToken && processedSubmissionTokens.has(input.submissionToken)) {
    return processedSubmissionTokens.get(input.submissionToken)!
  }

  const existingOrders = getStoredCustomerOrders()
  const { compactDate, orderDate, orderTime } = getKolkataDateTimeParts()
  const sequence = String(existingOrders.length + 1).padStart(3, '0')

  const orderId = `TC-${compactDate}-${sequence}`
  const billNumber = `BILL-${compactDate}-${sequence}`

  const orderItems: CustomerOrderItem[] = input.items.map((item) => ({
    menuItemId: item.menuItemId,
    nameEn: item.nameEn,
    nameTa: item.nameTa,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    itemTotal: calculateItemSubtotal(item.unitPrice, item.quantity),
  }))

  const gstRate = loadRestaurantStore().settings.gstRate
  const summary = calculateCartSummary(orderItems, gstRate)

  const record: CustomerOrderRecord = {
    id: `ord-${Date.now()}-${sequence}`,
    orderId,
    billNumber,
    tableNumber: input.tableNumber,
    selectedLanguage: input.selectedLanguage,
    mealType: input.mealType,
    items: orderItems,
    totalItems: summary.totalItems,
    subtotal: summary.cartSubtotal,
    gstRate: summary.gstRate,
    tax: summary.taxAmount,
    grandTotal: summary.grandTotal,
    specialInstructions: input.specialInstructions,
    orderDate,
    orderTime,
    orderStatus: 'Pending',
    paymentStatus: 'Unpaid',
    createdAt: new Date().toISOString(),
  }

  const updatedOrders = [...existingOrders, record]
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders))
      window.sessionStorage.setItem(LATEST_ORDER_ID_KEY, record.orderId)
      window.dispatchEvent(new CustomEvent(ORDERS_UPDATED_EVENT))
    } catch {
      // Ignore storage failures
    }
  }

  if (input.submissionToken) {
    processedSubmissionTokens.set(input.submissionToken, record)
  }

  return record
}

const ALLOWED_KITCHEN_TRANSITIONS: Record<CustomerOrderStatus, CustomerOrderStatus | null> = {
  Pending: 'Accepted',
  Accepted: 'Preparing',
  Preparing: 'Ready',
  Ready: 'Served',
  Served: null,
  Completed: null,
}

export function getNextKitchenStatus(
  current: CustomerOrderStatus,
): CustomerOrderStatus | null {
  return ALLOWED_KITCHEN_TRANSITIONS[current] ?? null
}

/**
 * Updates only the Kitchen preparation status on a stored order.
 * Never modifies paymentStatus, prices, or order items.
 */
export function updateKitchenOrderStatus(
  orderId: string,
  expectedNextStatus: CustomerOrderStatus,
): CustomerOrderRecord | null {
  const orders = getStoredCustomerOrders()
  let updatedRecord: CustomerOrderRecord | null = null

  const nextOrders = orders.map((ord) => {
    if (ord.orderId !== orderId) return ord
    const allowedNext = ALLOWED_KITCHEN_TRANSITIONS[ord.orderStatus]
    if (allowedNext !== expectedNextStatus) return ord
    updatedRecord = {
      ...ord,
      orderStatus: expectedNextStatus,
    }
    return updatedRecord
  })

  if (!updatedRecord) return null

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders))
      window.dispatchEvent(new CustomEvent(ORDERS_UPDATED_EVENT))
    } catch {
      // Ignore storage errors
    }
  }

  return updatedRecord
}
