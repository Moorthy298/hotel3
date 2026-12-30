import type {
  BadgeVariant,
  OrderPriority,
  OrderStatus,
  PaymentStatus,
  TableStatus,
} from '../types'

interface StatusPresentation {
  label: string
  variant: BadgeVariant
}

export const TABLE_STATUS_META: Record<TableStatus, StatusPresentation> = {
  available: { label: 'Available', variant: 'success' },
  occupied: { label: 'Occupied', variant: 'info' },
  reserved: { label: 'Reserved', variant: 'warning' },
  billing: { label: 'Billing Pending', variant: 'primary' },
  cleaning: { label: 'Cleaning', variant: 'neutral' },
}

export const ORDER_STATUS_META: Record<OrderStatus, StatusPresentation> = {
  pending: { label: 'New Ticket', variant: 'warning' },
  confirmed: { label: 'Confirmed', variant: 'info' },
  preparing: { label: 'Preparing', variant: 'primary' },
  ready: { label: 'Ready for Pickup', variant: 'success' },
  completed: { label: 'Completed', variant: 'neutral' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
}

export const PAYMENT_STATUS_META: Record<PaymentStatus, StatusPresentation> = {
  paid: { label: 'Paid', variant: 'success' },
  pending: { label: 'Unpaid', variant: 'warning' },
  partial: { label: 'Partial', variant: 'info' },
  refunded: { label: 'Refunded', variant: 'danger' },
}

export const ORDER_PRIORITY_META: Record<OrderPriority, StatusPresentation> = {
  normal: { label: 'Standard', variant: 'neutral' },
  high: { label: 'Priority', variant: 'warning' },
  rush: { label: 'Rush', variant: 'danger' },
}
