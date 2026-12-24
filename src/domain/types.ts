/** Что происходит с отдельной строкой заявки. */
export type ItemStatus = 'matched' | 'pending' | 'not_found' | 'excluded'

/** Оплата живёт отдельно от обработки заявки. */
export type PaymentStatus = 'not_issued' | 'unpaid' | 'paid'

/** Этапы обработки заявки глазами покупателя. */
export type Stage = 'received' | 'matching' | 'decision' | 'confirmed' | 'shipping'

export interface OrderItem {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: ItemStatus
}

export interface Payer {
  name: string
  inn: string
  kpp: string
  address: string
  email: string
  note: string
}

export interface Invoice {
  number: string
  filename: string
  note: string
}

export interface Order {
  number: string
  paymentStatus: PaymentStatus
  totalKopecks: number
  payer: Payer
  invoice: Invoice | null
  items: OrderItem[]
}
