import { ShoppingCart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../routes/routePaths'

export interface FloatingCartButtonProps {
  totalItems: number
  ariaLabel?: string
}

export function FloatingCartButton({
  totalItems,
  ariaLabel = 'Open Cart',
}: FloatingCartButtonProps) {
  const navigate = useNavigate()

  return (
    <button
      type="button"
      onClick={() => navigate(ROUTES.CUSTOMER.CART)}
      aria-label={ariaLabel}
      className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-brand-primary text-white shadow-xl transition-all duration-150 hover:scale-105 hover:bg-brand-primary-hover active:scale-95 sm:bottom-8 sm:right-6 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
    >
      <ShoppingCart className="h-6 w-6" />
      <span
        aria-label="Cart item count"
        className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-white bg-brand-secondary px-1.5 font-display text-xs font-extrabold text-brand-ink tabular-nums shadow-xs"
      >
        {totalItems}
      </span>
    </button>
  )
}
