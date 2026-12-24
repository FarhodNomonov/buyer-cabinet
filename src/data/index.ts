import type { Order } from '../domain/types'
import raw from './order.json'

/** Учебные данные из задания. В рабочей версии здесь будет запрос к API. */
export const sourceOrder = raw as Order
