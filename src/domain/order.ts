import type { Order, OrderItem, Stage } from './types'

export interface OrderSummary {
  itemCount: number
  matched: OrderItem[]
  /** Строки без предложения: ещё ищем или уже не нашли. */
  open: OrderItem[]
  excluded: OrderItem[]
  totalKopecks: number
  /** Итог окончательный, когда не осталось строк без решения. */
  isFinal: boolean
}

export function summarize(order: Order): OrderSummary {
  const matched = order.items.filter((item) => item.status === 'matched')
  const open = order.items.filter((item) => item.status === 'pending' || item.status === 'not_found')
  const excluded = order.items.filter((item) => item.status === 'excluded')
  return {
    itemCount: order.items.length,
    matched,
    open,
    excluded,
    totalKopecks: matched.reduce((sum, item) => sum + (item.lineTotalKopecks ?? 0), 0),
    isFinal: open.length === 0,
  }
}

export interface ShippingGroup {
  eta: string
  count: number
}

/** Группирует подобранные строки по сроку отгрузки, порядок как в заявке. */
export function shippingGroups(items: OrderItem[]): ShippingGroup[] {
  const counts = new Map<string, number>()
  for (const item of items) {
    if (item.shippingEta) counts.set(item.shippingEta, (counts.get(item.shippingEta) ?? 0) + 1)
  }
  return [...counts].map(([eta, count]) => ({ eta, count }))
}

function withoutOffer(item: OrderItem): OrderItem {
  return {
    ...item,
    supplierName: null,
    supplierSku: null,
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
    status: 'pending',
  }
}

/**
 * Показывает учебную заявку на выбранном этапе.
 * Исходные данные соответствуют этапу matching, цены нигде не придумываются.
 */
export function orderAtStage(source: Order, stage: Stage): Order {
  const replaceOpen = (status: 'not_found' | 'excluded') =>
    source.items.map((item) => (item.status === 'pending' ? { ...item, status } : item))

  switch (stage) {
    case 'received':
      return { ...source, paymentStatus: 'not_issued', invoice: null, items: source.items.map(withoutOffer) }
    case 'matching':
      return source
    case 'decision':
      return { ...source, items: replaceOpen('not_found') }
    case 'confirmed':
      return { ...source, items: replaceOpen('excluded') }
    case 'shipping':
      return { ...source, paymentStatus: 'paid', items: replaceOpen('excluded') }
  }
}
