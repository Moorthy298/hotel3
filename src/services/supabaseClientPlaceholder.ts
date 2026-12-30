import { restaurantConfig } from '../config/restaurantConfig'
import type {
  DiningTable,
  MenuCategory,
  MenuItem,
  Order,
  PaymentRecord,
} from '../types'

/**
 * Repository contract prepared for Milestone 2 Supabase integration.
 * Currently unimplemented against live database; mock data resides in src/data/.
 */
export interface RestaurantDataRepository {
  getCategories: () => Promise<MenuCategory[]>
  getMenuItems: () => Promise<MenuItem[]>
  getTables: () => Promise<DiningTable[]>
  getOrders: () => Promise<Order[]>
  getPayments: () => Promise<PaymentRecord[]>
}

export const supabaseIntegrationMetadata = {
  provider: restaurantConfig.dataSource.provider,
  readyForIntegration: restaurantConfig.dataSource.supabaseReady,
  tablesSchemaPlanned: [
    'restaurant_settings',
    'menu_schedules',
    'menu_categories',
    'menu_items',
    'dining_tables',
    'orders',
    'order_items',
    'payments',
  ],
} as const
