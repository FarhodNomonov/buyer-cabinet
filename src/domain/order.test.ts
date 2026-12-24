import { describe, expect, it } from 'vitest'
import { sourceOrder } from '../data'
import { acrossPositions, formatEta, formatMoney, forPositions } from './format'
import { orderAtStage, shippingGroups, summarize } from './order'
import { STAGES, stageCopy } from './stages'

const plain = (text: string) => text.replace(/\u00a0|\u202f/g, ' ')

describe('учебные данные', () => {
  it('сумма строки равна цене, умноженной на количество', () => {
    for (const item of sourceOrder.items.filter((i) => i.status === 'matched')) {
      expect(item.lineTotalKopecks).toBe(item.unitPriceKopecks! * item.quantity)
    }
  })

  it('итог по строкам совпадает с итогом заявки: 131 786 ₽', () => {
    expect(summarize(sourceOrder).totalKopecks).toBe(sourceOrder.totalKopecks)
    expect(plain(formatMoney(sourceOrder.totalKopecks))).toBe('131 786 ₽')
  })

  it('подобраны 9 из 10 позиций, итог предварительный', () => {
    const summary = summarize(sourceOrder)
    expect(summary.matched).toHaveLength(9)
    expect(summary.open.map((i) => i.id)).toEqual([10])
    expect(summary.isFinal).toBe(false)
  })
})

describe('этапы заявки', () => {
  it('до подбора нет цен, итога и счёта', () => {
    const order = orderAtStage(sourceOrder, 'received')
    expect(order.items.every((i) => i.unitPriceKopecks === null)).toBe(true)
    expect(order.invoice).toBeNull()
    expect(order.paymentStatus).toBe('not_issued')
  })

  it('позиция без предложения никогда не получает цену', () => {
    for (const { id } of STAGES) {
      const item = orderAtStage(sourceOrder, id).items.find((i) => i.id === 10)!
      expect(item.unitPriceKopecks).toBeNull()
      expect(item.lineTotalKopecks).toBeNull()
    }
  })

  it('итог становится окончательным только после решения покупателя', () => {
    const finals = STAGES.map(({ id }) => summarize(orderAtStage(sourceOrder, id)).isFinal)
    expect(finals).toEqual([false, false, false, true, true])
  })

  it('оплата меняется отдельно от обработки', () => {
    const payments = STAGES.map(({ id }) => orderAtStage(sourceOrder, id).paymentStatus)
    expect(payments).toEqual(['not_issued', 'unpaid', 'unpaid', 'unpaid', 'paid'])
  })

  it('действие требуется только при решении и оплате', () => {
    const actions = STAGES.filter(({ id }) => stageCopy(id, orderAtStage(sourceOrder, id)).needsAction)
    expect(actions.map((s) => s.id)).toEqual(['decision', 'confirmed'])
  })

  it('исходная заявка не изменяется', () => {
    const before = JSON.stringify(sourceOrder)
    STAGES.forEach(({ id }) => orderAtStage(sourceOrder, id))
    expect(JSON.stringify(sourceOrder)).toBe(before)
  })
})

describe('сроки и слова', () => {
  it('группирует сроки отгрузки', () => {
    expect(shippingGroups(sourceOrder.items).map((g) => g.count)).toEqual([7, 2])
  })

  it('склоняет «позиции» и ставит тире в сроках', () => {
    expect(plain(forPositions(1))).toBe('на 1 позицию')
    expect(plain(forPositions(9))).toBe('на 9 позиций')
    expect(plain(acrossPositions(9))).toBe('по 9 позициям')
    expect(formatEta('2-3 рабочих дня')).toBe('2–3 рабочих дня')
  })
})
