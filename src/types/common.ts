export type PanelId = 'customer' | 'admin' | 'counter' | 'kitchen'

export type AsyncViewMode = 'data' | 'loading' | 'empty'

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'

/**
 * Shared Supabase-aligned entity fields so future table rows map 1:1.
 */
export interface BaseEntity {
  id: string
  createdAt: string
  updatedAt: string
  isActive?: boolean
}
