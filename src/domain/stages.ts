import { forPositions, formatMoney } from './format'
import { summarize } from './order'
import type { Order, PaymentStatus, Stage } from './types'

export interface StageInfo {
  id: Stage
  label: string
  /** Пояснение к шагу, который бывает не у каждой заявки. */
  hint?: string
}

export const STAGES: readonly StageInfo[] = [
  { id: 'received', label: 'Заявка принята' },
  { id: 'matching', label: 'Подбор товаров' },
  { id: 'decision', label: 'Ваше решение', hint: 'если что-то не найдём' },
  { id: 'confirmed', label: 'Состав подтверждён' },
  { id: 'shipping', label: 'Отгрузка', hint: 'после оплаты' },
]

export function isStage(value: string | null): value is Stage {
  return STAGES.some((stage) => stage.id === value)
}

export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  not_issued: 'Счёт ещё не выставлен',
  unpaid: 'Не оплачен',
  paid: 'Оплачен',
}

export interface StageCopy {
  title: string
  text: string
  /** Что требуется от покупателя. */
  you: string
  /** Нужно ли действие, чтобы заявка двигалась дальше. */
  needsAction: boolean
  next: string
}

function names(items: { clientName: string }[]): string {
  return items.map((item) => `«${item.clientName}»`).join(', ')
}

export function stageCopy(stage: Stage, order: Order): StageCopy {
  const { itemCount, matched, open, excluded, totalKopecks } = summarize(order)

  switch (stage) {
    case 'received':
      return {
        title: 'Заявка у нас, начинаем подбор',
        text: `Получили список ${forPositions(itemCount)}. Проверяем названия и количество, затем запросим товары у поставщиков.`,
        you: 'Пока ничего не нужно',
        needsAction: false,
        next: 'Покажем товар, цену и срок по каждой позиции',
      }
    case 'matching':
      return {
        title: `Подобрали ${matched.length} из ${itemCount} позиций`,
        text: `Ещё ищем у поставщиков ${names(open)}. По остальным позициям товар, цена и срок уже известны.`,
        you: `Ничего не нужно. Счёт ${forPositions(matched.length)} можно оплатить сейчас или дождаться последней`,
        needsAction: false,
        next: 'Найдём товар и пересчитаем итог. Если не найдём, спросим вас',
      }
    case 'decision':
      return {
        title: 'Нужно ваше решение по одной позиции',
        text: `${names(open)} нет у наших поставщиков. Можно оформить заказ без этой позиции или попросить нас искать дальше.`,
        you: 'Выберите, как поступить',
        needsAction: true,
        next: 'Зафиксируем состав и итог заказа',
      }
    case 'confirmed':
      return {
        title: 'Состав подтверждён, ждём оплату',
        text: `В заказе ${matched.length} из ${itemCount} позиций на ${formatMoney(totalKopecks)}. ${names(excluded)} убрали по вашему решению.`,
        you: 'Скачайте и оплатите счёт',
        needsAction: true,
        next: 'Получим оплату и передадим товары на отгрузку',
      }
    case 'shipping':
      return {
        title: 'Оплата получена, готовим отгрузку',
        text: `Собираем заказ ${forPositions(matched.length)}. Сроки отличаются, поэтому товары отправим частями.`,
        you: 'Пока ничего не нужно',
        needsAction: false,
        next: 'Отгрузим товары в сроки, указанные по позициям',
      }
  }
}
