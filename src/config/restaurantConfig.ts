import type { RestaurantConfig } from '../types'

/**
 * Centralized restaurant configuration.
 * All operational panels (Customer, Admin, Counter, Kitchen) read branding,
 * timings, currency, tax rates, zones, and schedule windows from this single source.
 * Ready for future hydration from Supabase `restaurant_settings` table.
 */
export const restaurantConfig: RestaurantConfig = {
  id: 'rest-prakash-01',
  name: 'Prakash Restaurant',
  shortName: 'Prakash Restaurant',
  tagline: 'Authentic South Indian & Multi-Cuisine Dining',
  branchCode: 'MAIN-01',
  address: '240 Heritage Promenade, Culinary District',
  phone: '+91 98400 12345',
  currency: {
    code: 'INR',
    symbol: '₹',
    locale: 'en-IN',
  },
  taxes: {
    taxRate: 0,
    taxLabel: 'Taxes (Configured Later)',
    serviceChargeRate: 0,
    serviceChargeLabel: 'Service Charge (Configured Later)',
  },
  timing: {
    defaultPrepMinutes: 18,
    urgentOrderMinutes: 25,
    tableTurnWarningMinutes: 90,
    mockNetworkDelayMs: 450,
  },
  tablesConfig: {
    totalTables: 25,
    zones: ['Main Dining', 'Garden Patio', 'Chef Counter', 'Private Lounge'],
  },
  paymentMethods: ['Card', 'Cash', 'Digital Wallet', 'UPI'],
  customerPortal: {
    externalTableQueryParam: 'table',
    allowGuestBrowseWithoutTable: false,
    defaultLanguageCode: 'en',
  },
  menuSchedules: [
    {
      id: 'sched-breakfast',
      slug: 'breakfast',
      name: 'Breakfast',
      description: 'Traditional South Indian tiffin classics.',
      startTime: '07:00',
      endTime: '11:00',
      days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
      categoryCount: 1,
      accentTone: 'amber',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      isActive: true,
    },
    {
      id: 'sched-lunch',
      slug: 'lunch',
      name: 'Lunch',
      description: 'Full meals, biryanis, chicken, mutton, rice, noodles & parotta.',
      startTime: '11:00',
      endTime: '15:00',
      days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
      categoryCount: 8,
      accentTone: 'emerald',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      isActive: true,
    },
    {
      id: 'sched-dinner',
      slug: 'dinner',
      name: 'Dinner',
      description: 'Evening tiffin, tandoori, shawarma, noodles, rice & biryanis.',
      startTime: '18:00',
      endTime: '22:00',
      days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
      categoryCount: 3,
      accentTone: 'rose',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      isActive: true,
    },
  ],
  dataSource: {
    provider: 'mock',
    supabaseReady: true,
    requiredEnvKeys: ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'],
  },
}
