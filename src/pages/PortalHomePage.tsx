import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ChefHat,
  CreditCard,
  LayoutDashboard,
  Link2,
  Smartphone,
} from 'lucide-react'
import { restaurantConfig } from '../config/restaurantConfig'
import { PANEL_METADATA } from '../routes/navigationConfig'
import { ROUTES } from '../routes/routePaths'
import { ActiveSchedulePill, RestaurantBrand } from '../components/common'
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui'

const PANEL_CARDS = [
  {
    meta: PANEL_METADATA.customer,
    icon: Smartphone,
    modules: [
      'Welcome & External Table URL Entry',
      'Tamil & English Language Selection',
      '25-Table Selection & Dynamic Meal Menu',
      'Cart, Checkout & 80mm Thermal Bill',
    ],
    ctaLabel: 'Open Customer Panel',
  },
  {
    meta: PANEL_METADATA.admin,
    icon: LayoutDashboard,
    modules: [
      'Executive Sales Dashboard',
      'Food, Category & Price Management',
      'Meal Menu Management & 25-Table Monitor',
      'Sales Reports with CSV & PDF Export',
    ],
    ctaLabel: 'Open Admin Panel',
  },
  {
    meta: PANEL_METADATA.counter,
    icon: CreditCard,
    modules: [
      '25-Table Overview & Order Details',
      'Multi-Order Consolidated Billing',
      'Cash, UPI, GPay, PhonePe & Card Settlement',
      'Payment History & 80mm Receipts',
    ],
    ctaLabel: 'Open Counter Panel',
  },
  {
    meta: PANEL_METADATA.kitchen,
    icon: ChefHat,
    modules: [
      'Live Incoming Order Alerts',
      'Pending, Preparing & Ready Queues',
      'Category Filters & Waiting Priority',
      'Full-Screen KDS Mode',
    ],
    ctaLabel: 'Open Kitchen Panel',
  },
]

export function PortalHomePage() {
  return (
    <div className="min-h-dvh bg-brand-bg">
      <header className="border-b border-brand-border bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <RestaurantBrand subtitle={restaurantConfig.tagline} />
          <div className="flex flex-wrap items-center gap-2.5">
            <ActiveSchedulePill />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        <section className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8 shadow-2xs">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <Badge variant="primary">Hospitality Operations Suite</Badge>
              <h1 className="font-display text-2xl font-bold tracking-tight text-brand-ink sm:text-3xl">
                Prakash Restaurant — Restaurant Management & Digital Dining
              </h1>
              <p className="text-sm leading-relaxed text-brand-muted sm:text-base">
                Select an operational panel below to access guest table ordering, administration,
                counter POS billing, or kitchen display operations.
              </p>
            </div>

            <div className="flex flex-col gap-2 rounded-xl border border-brand-border bg-brand-surface-soft p-4 text-xs text-brand-muted lg:min-w-[300px]">
              <span className="font-semibold text-brand-ink">External Table Link Access</span>
              <p>
                Open the guest ordering flow directly with a table parameter such as{' '}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-brand-accent">
                  ?table=T-04
                </code>
                .
              </p>
              <Link to={`${ROUTES.CUSTOMER.WELCOME}?table=T-04`} className="pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  fullWidth
                  leftIcon={<Link2 className="h-3.5 w-3.5" />}
                >
                  Open Table 04 Guest Flow
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {PANEL_CARDS.map(({ meta, icon: Icon, modules, ctaLabel }) => (
            <Card
              key={meta.id}
              className="flex flex-col justify-between border-brand-border transition-shadow hover:shadow-md"
            >
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand-primary/30 bg-brand-primary-soft text-brand-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle>{meta.name}</CardTitle>
                    <CardDescription>{meta.subtitle}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-5">
                <ul className="space-y-2 text-sm text-brand-muted">
                  {modules.map((mod) => (
                    <li key={mod} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-primary" />
                      <span>{mod}</span>
                    </li>
                  ))}
                </ul>
                <Link to={meta.basePath}>
                  <Button
                    variant="primary"
                    fullWidth
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    {ctaLabel}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </section>
      </main>
    </div>
  )
}
