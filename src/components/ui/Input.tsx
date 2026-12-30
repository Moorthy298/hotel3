import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

export interface FormFieldProps {
  label: string
  htmlFor?: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
}

export function FormField({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-brand-ink">
        {label}
        {required && <span className="ml-1 text-rose-600">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-rose-600">{error}</p>
      ) : (
        hint && <p className="text-xs text-brand-muted">{hint}</p>
      )}
    </div>
  )
}

const INPUT_BASE_CLASS =
  'w-full rounded-lg border border-brand-border bg-white px-3.5 py-2 text-sm text-brand-ink placeholder:text-brand-muted/70 transition-colors focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/25 disabled:cursor-not-allowed disabled:bg-brand-surface-soft'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: ReactNode
}

export function Input({ leftIcon, className, ...props }: InputProps) {
  if (!leftIcon) {
    return <input className={cn(INPUT_BASE_CLASS, className)} {...props} />
  }
  return (
    <div className="relative flex items-center">
      <span className="pointer-events-none absolute left-3 text-brand-muted">{leftIcon}</span>
      <input className={cn(INPUT_BASE_CLASS, 'pl-9', className)} {...props} />
    </div>
  )
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(INPUT_BASE_CLASS, 'pr-8', className)} {...props}>
      {children}
    </select>
  )
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(INPUT_BASE_CLASS, 'min-h-[88px] resize-y', className)} {...props} />
}
