import {
  Armchair,
  BarChart3,
  BellRing,
  CalendarClock,
  CheckCircle2,
  ChefHat,
  Clock,
  CreditCard,
  DollarSign,
  Flame,
  FolderTree,
  Globe,
  Grid2x2,
  History,
  Home,
  LayoutDashboard,
  Receipt,
  Settings,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react'
import type { NavItemConfig, PanelMetadata } from '../types'
import { ROUTES } from './routePaths'

export const PANEL_METADATA: Record<'customer' | 'admin' | 'counter' | 'kitchen', PanelMetadata> = {
  customer: {
    id: 'customer',
    name: 'Customer Panel',
    subtitle: 'Mobile Digital Dining & Ordering',
    basePath: ROUTES.CUSTOMER.ROOT,
    accentBgClass: 'bg-brand-primary',
    accentTextClass: 'text-brand-primary',
    accentBorderClass: 'border-brand-primary/30',
  },
  admin: {
    id: 'admin',
    name: 'Admin Panel',
    subtitle: 'Catalog, Pricing & Operations Control',
    basePath: ROUTES.ADMIN.DASHBOARD,
    accentBgClass: 'bg-brand-primary',
    accentTextClass: 'text-brand-primary',
    accentBorderClass: 'border-brand-primary/30',
  },
  counter: {
    id: 'counter',
    name: 'Counter Panel',
    subtitle: 'POS Desk, Billing & Table Turns',
    basePath: ROUTES.COUNTER.DASHBOARD,
    accentBgClass: 'bg-brand-accent',
    accentTextClass: 'text-brand-accent',
    accentBorderClass: 'border-brand-accent/30',
  },
  kitchen: {
    id: 'kitchen',
    name: 'Kitchen Panel',
    subtitle: 'Kitchen Display System (KDS)',
    basePath: ROUTES.KITCHEN.DASHBOARD,
    accentBgClass: 'bg-brand-primary',
    accentTextClass: 'text-amber-700',
    accentBorderClass: 'border-brand-secondary/60',
  },
}

export const ADMIN_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'admin-dashboard',
    label: 'Dashboard',
    path: ROUTES.ADMIN.DASHBOARD,
    icon: LayoutDashboard,
    description: 'Executive metrics & sales charts',
  },
  {
    id: 'admin-foods',
    label: 'Food Management',
    path: ROUTES.ADMIN.FOODS,
    icon: UtensilsCrossed,
    description: 'Menu items, images & availability',
  },
  {
    id: 'admin-categories',
    label: 'Category Management',
    path: ROUTES.ADMIN.CATEGORIES,
    icon: FolderTree,
    description: 'Organize menu groupings',
  },
  {
    id: 'admin-prices',
    label: 'Price Management',
    path: ROUTES.ADMIN.PRICES,
    icon: DollarSign,
    description: 'Edit food item prices',
  },
  {
    id: 'admin-menu-management',
    label: 'Menu Management',
    path: ROUTES.ADMIN.MENU_MANAGEMENT,
    icon: CalendarClock,
    description: 'Assign items to fixed meals',
  },
  {
    id: 'admin-tables',
    label: 'Table Monitoring',
    path: ROUTES.ADMIN.TABLES,
    icon: Armchair,
    description: '25-table floor & order monitor',
  },
  {
    id: 'admin-reports',
    label: 'Sales Reports',
    path: ROUTES.ADMIN.REPORTS,
    icon: BarChart3,
    description: 'Order analytics & CSV/PDF export',
  },
  {
    id: 'admin-settings',
    label: 'Settings',
    path: ROUTES.ADMIN.SETTINGS,
    icon: Settings,
    description: 'Restaurant profile & GST',
  },
]

export const COUNTER_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'counter-dashboard',
    label: 'Dashboard',
    path: ROUTES.COUNTER.DASHBOARD,
    icon: LayoutDashboard,
    description: 'Table & collection summary',
  },
  {
    id: 'counter-overview',
    label: 'Table Overview',
    path: ROUTES.COUNTER.TABLE_OVERVIEW,
    icon: Grid2x2,
    description: 'All 25 tables & order details',
  },
  {
    id: 'counter-billing',
    label: 'Billing',
    path: ROUTES.COUNTER.BILLING,
    icon: Receipt,
    description: 'Consolidated table billing',
  },
  {
    id: 'counter-payment-mgmt',
    label: 'Payment Management',
    path: ROUTES.COUNTER.PAYMENT_MANAGEMENT,
    icon: CreditCard,
    description: 'Collect full or partial payments',
  },
  {
    id: 'counter-payments',
    label: 'Payment History',
    path: ROUTES.COUNTER.PAYMENTS,
    icon: History,
    description: 'Settled transaction ledger',
  },
]

export const KITCHEN_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'kitchen-overview',
    label: 'Overview',
    path: ROUTES.KITCHEN.DASHBOARD,
    icon: LayoutDashboard,
    description: 'KDS summary & queue metrics',
  },
  {
    id: 'kitchen-new',
    label: 'New Orders',
    path: ROUTES.KITCHEN.ORDERS,
    icon: BellRing,
    description: 'Live incoming kitchen feed',
  },
  {
    id: 'kitchen-pending',
    label: 'Pending Orders',
    path: ROUTES.KITCHEN.PENDING_ORDERS,
    icon: Flame,
    description: 'Awaiting prep start',
  },
  {
    id: 'kitchen-preparing',
    label: 'Preparing Orders',
    path: ROUTES.KITCHEN.PREPARING_ORDERS,
    icon: ChefHat,
    description: 'Currently cooking',
  },
  {
    id: 'kitchen-ready',
    label: 'Ready Orders',
    path: ROUTES.KITCHEN.READY_ORDERS,
    icon: Clock,
    description: 'At pass awaiting runner',
  },
  {
    id: 'kitchen-served',
    label: 'Served Orders',
    path: ROUTES.KITCHEN.SERVED_ORDERS,
    icon: CheckCircle2,
    description: 'Completed kitchen archive',
  },
  {
    id: 'kitchen-settings',
    label: 'Kitchen Settings',
    path: ROUTES.KITCHEN.SETTINGS,
    icon: Settings,
    description: 'Sound alerts & KDS thresholds',
  },
]

export const CUSTOMER_BOTTOM_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'cust-welcome',
    label: 'Welcome',
    path: ROUTES.CUSTOMER.WELCOME,
    icon: Home,
  },
  {
    id: 'cust-tables',
    label: 'Table',
    path: ROUTES.CUSTOMER.TABLES,
    icon: Armchair,
  },
  {
    id: 'cust-menu',
    label: 'Menu',
    path: ROUTES.CUSTOMER.MENU,
    icon: UtensilsCrossed,
  },
  {
    id: 'cust-cart',
    label: 'Cart',
    path: ROUTES.CUSTOMER.CART,
    icon: ShoppingBag,
  },
  {
    id: 'cust-bill',
    label: 'Bill',
    path: ROUTES.CUSTOMER.BILL,
    icon: Receipt,
  },
]

export const CUSTOMER_STEP_LINKS: NavItemConfig[] = [
  {
    id: 'step-welcome',
    label: 'Welcome',
    path: ROUTES.CUSTOMER.WELCOME,
    icon: Home,
  },
  {
    id: 'step-language',
    label: 'Language',
    path: ROUTES.CUSTOMER.LANGUAGE,
    icon: Globe,
  },
  {
    id: 'step-tables',
    label: 'Table Selection',
    path: ROUTES.CUSTOMER.TABLES,
    icon: Armchair,
  },
  {
    id: 'step-menu',
    label: 'Food Menu',
    path: ROUTES.CUSTOMER.MENU,
    icon: UtensilsCrossed,
  },
  {
    id: 'step-cart',
    label: 'Cart',
    path: ROUTES.CUSTOMER.CART,
    icon: ShoppingBag,
  },
  {
    id: 'step-confirm',
    label: 'Order Status',
    path: ROUTES.CUSTOMER.ORDER_CONFIRMATION,
    icon: CheckCircle2,
  },
  {
    id: 'step-bill',
    label: 'Bill',
    path: ROUTES.CUSTOMER.BILL,
    icon: Receipt,
  },
]



