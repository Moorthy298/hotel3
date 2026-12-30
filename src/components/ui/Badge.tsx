import type { HTMLAttributes } from 'react'
import type { BadgeVariant } from '../../types'
import { cn } from '../../utils/cn'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  dot?: boolean
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-brand-primary text-white border-brand-primary',
  primary: 'bg-brand-primary-soft text-[#C2410C] border-brand-primary/30',
  success: 'bg-brand-success-soft text-emerald-900 border-brand-success/40',
  warning: 'bg-brand-secondary-soft text-amber-950 border-brand-secondary/70',
  danger: 'bg-rose-50 text-rose-800 border-rose-200',
  info: 'bg-brand-accent-soft text-[#0C6887] border-brand-accent/30',
  neutral: 'bg-brand-surface-soft text-brand-muted border-brand-border',
}

const DOT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-white',
  primary: 'bg-brand-primary',
  success: 'bg-brand-success',
  warning: 'bg-brand-secondary',
  danger: 'bg-rose-600',
  info: 'bg-brand-accent',
  neutral: 'bg-brand-muted',
}

export function Badge({
  variant = 'neutral',
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', DOT_CLASSES[variant])} />}
      {children}
    </span>
  )
}
