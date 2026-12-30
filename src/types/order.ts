import type { BaseEntity } from './common'
import type { MealType } from './menu'

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled'

export type OrderPriority = 'normal' | 'high' | 'rush'

export type PaymentMethod = 'Card' | 'Cash' | 'Digital Wallet' | 'UPI'

export type PaymentStatus = 'paid' | 'pending' | 'partial' | 'refunded'

export interface OrderItem {
  id: string
  menuItemId: string
  name: string
  quantity: number
  unitPrice: number
  notes?: string
  station: string
  isPrepared?: boolean
}

export interface Order extends BaseEntity {
  orderNumber: string
  tableId: string
  tableNumber: string
  guestLanguageCode: string
  status: OrderStatus
  priority: OrderPriority
  items: OrderItem[]
  subtotal: number
  taxAmount: number
  serviceChargeAmount: number
  totalAmount: number
  placedAtLabel: string
  elapsedMinutes: number
  estimatedPrepMinutes: number
  specialInstructions?: string
  paymentStatus: PaymentStatus
  paymentMethod?: PaymentMethod
}

export interface PaymentRecord extends BaseEntity {
  transactionRef: string
  orderId: string
  orderNumber: string
  tableNumber: string
  amount: number
  method: PaymentMethod
  status: PaymentStatus
  processedAtLabel: string
  cashierName: string
}

export interface BillLineBreakdown {
  subtotal: number
  taxAmount: number
  serviceChargeAmount: number
  discountAmount: number
  grandTotal: number
}

export type CustomerOrderStatus =
  | 'Pending'
  | 'Accepted'
  | 'Preparing'
  | 'Ready'
  | 'Served'
  | 'Completed'

export type CustomerPaymentStatus = 'Unpaid' | 'Partially Paid' | 'Paid'

export type CounterPaymentMethod =
  | 'Cash'
  | 'UPI'
  | 'Google Pay'
  | 'PhonePe'
  | 'Debit Card'
  | 'Credit Card'

export interface CustomerOrderItem {
  menuItemId: string
  nameEn: string
  nameTa: string
  quantity: number
  unitPrice: number
  itemTotal: number
}

export interface CustomerOrderRecord {
  id: string
  orderId: string
  billNumber: string
  tableNumber: string
  selectedLanguage: string
  mealType: MealType | 'closed'
  items: CustomerOrderItem[]
  totalItems: number
  subtotal: number
  gstRate: number
  tax: number
  grandTotal: number
  paidAmount?: number
  specialInstructions?: string
  orderDate: string
  orderTime: string
  orderStatus: CustomerOrderStatus
  paymentStatus: CustomerPaymentStatus
  createdAt: string
}

export interface CounterPaymentTransaction {
  id: string
  paymentId: string
  billNumber: string
  tableNumber: string
  orderIds: string[]
  itemsSnapshot: CustomerOrderItem[]
  subtotal: number
  gstRate: number
  tax: number
  grandTotal: number
  amountPaid: number
  balanceRemaining: number
  paymentMethod: CounterPaymentMethod
  paymentStatus: 'Paid' | 'Partially Paid'
  paymentDate: string
  paymentTime: string
  createdAt: string
}
