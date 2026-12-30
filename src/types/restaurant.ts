import type { BaseEntity } from './common'

export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export interface MenuScheduleWindow extends BaseEntity {
  slug: string
  name: string
  description: string
  /** 24h HH:mm format from centralized config */
  startTime: string
  /** 24h HH:mm format from centralized config */
  endTime: string
  days: DayOfWeek[]
  categoryCount?: number
  accentTone: 'amber' | 'emerald' | 'indigo' | 'rose' | 'slate'
}

export interface SupportedLanguage {
  code: string
  name: string
  nativeName: string
  regionLabel: string
  direction: 'ltr' | 'rtl'
  flagBadge: string
  isDefault?: boolean
}

export interface RestaurantConfig {
  id: string
  name: string
  shortName: string
  tagline: string
  branchCode: string
  address: string
  phone: string
  currency: {
    code: string
    symbol: string
    locale: string
  }
  taxes: {
    taxRate: number
    taxLabel: string
    serviceChargeRate: number
    serviceChargeLabel: string
  }
  timing: {
    defaultPrepMinutes: number
    urgentOrderMinutes: number
    tableTurnWarningMinutes: number
    mockNetworkDelayMs: number
  }
  tablesConfig: {
    totalTables: number
    zones: string[]
  }
  paymentMethods: string[]
  customerPortal: {
    /** Query parameter expected from externally generated table QR links */
    externalTableQueryParam: string
    allowGuestBrowseWithoutTable: boolean
    defaultLanguageCode: string
  }
  /** Centralized menu schedules — never hardcode schedule timings inside UI components */
  menuSchedules: MenuScheduleWindow[]
  dataSource: {
    provider: 'mock' | 'supabase'
    supabaseReady: boolean
    requiredEnvKeys: string[]
  }
}
