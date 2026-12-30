import type {
  BadgeVariant,
  OrderPriority,
  OrderStatus,
  PaymentStatus,
  TableStatus,
} from '../../types'
import {
  ORDER_PRIORITY_META,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  TABLE_STATUS_META,
} from '../../utils/status'
import { Badge } from '../ui/Badge'

type StatusBadgeProps =
  | { domain: 'table'; value: TableStatus }
  | { domain: 'order'; value: OrderStatus }
  | { domain: 'payment'; value: PaymentStatus }
  | { domain: 'priority'; value: OrderPriority }

export function StatusBadge(props: StatusBadgeProps) {
  let meta: { label: string; variant: BadgeVariant }

  switch (props.domain) {
    case 'table':
      meta = TABLE_STATUS_META[props.value]
      break
    case 'order':
      meta = ORDER_STATUS_META[props.value]
      break
    case 'payment':
      meta = PAYMENT_STATUS_META[props.value]
      break
    case 'priority':
      meta = ORDER_PRIORITY_META[props.value]
      break
  }

  return (
    <Badge variant={meta.variant} dot>
      {meta.label}
    </Badge>
  )
}
