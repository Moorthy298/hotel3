import type { BaseEntity } from './common'

export type TableStatus = 'available' | 'occupied' | 'reserved' | 'billing' | 'cleaning'

export type TableZone = 'Main Dining' | 'Garden Patio' | 'Chef Counter' | 'Private Lounge'

export interface DiningTable extends BaseEntity {
  tableNumber: string
  label: string
  zone: TableZone
  capacity: number
  status: TableStatus
  activeOrderId?: string
  activeOrderCode?: string
  guestCount?: number
  seatedMinutes?: number
  currentBillAmount?: number
}
