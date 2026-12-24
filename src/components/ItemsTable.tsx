import { formatEta, formatMoney, keepUnits, positions } from '../domain/format'
import { summarize } from '../domain/order'
import type { Order, OrderItem } from '../domain/types'
import { ClockIcon, MinusIcon, QuestionIcon } from './icons'

interface Props {
  order: Order
  onRestore: () => void
}

/*
 * На телефоне строки превращаются в карточки через CSS. Роли указаны явно,
 * потому что display: grid иначе убирает у таблицы смысл для скринридера.
 */
export function ItemsTable({ order, onRestore }: Props) {
  const { matched, itemCount, isFinal } = summarize(order)
  const canRestore = order.paymentStatus !== 'paid'

  return (
    <section className="items" aria-labelledby="items-title">
      <div className="items-head">
        <h2 id="items-title">Товары</h2>
        <p>
          {matched.length === 0
            ? `В заявке ${positions(itemCount)}`
            : `${isFinal ? 'В заказе' : 'Цена есть у'} ${matched.length} из ${itemCount}`}
        </p>
      </div>
      <table role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">№</th>
            <th role="columnheader" scope="col">В вашей заявке</th>
            <th role="columnheader" scope="col">Предлагаем</th>
            <th role="columnheader" scope="col" className="num">Кол-во</th>
            <th role="columnheader" scope="col" className="num">Цена</th>
            <th role="columnheader" scope="col" className="num">Сумма</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {order.items.map((item) => (
            <ItemRow key={item.id} item={item} hasTotal={matched.length > 0} onRestore={canRestore ? onRestore : undefined} />
          ))}
        </tbody>
      </table>
    </section>
  )
}

interface RowProps {
  item: OrderItem
  /** Пока итога нет, не нужно объяснять, что строка в него не входит. */
  hasTotal: boolean
  onRestore?: () => void
}

function ItemRow({ item, hasTotal, onRestore }: RowProps) {
  const hasOffer = item.status === 'matched'
  return (
    <tr role="row" id={`item-${item.id}`} className={`row row-${item.status}`}>
      <td role="cell" className="cell-id">{item.id}</td>
      <td role="cell" className="cell-client" data-label="В вашей заявке">{keepUnits(item.clientName)}</td>
      <td role="cell" className="cell-offer" data-label="Предлагаем">
        {hasOffer ? (
          <>
            <span className="offer-name">{keepUnits(item.supplierName ?? '')}</span>
            <span className="offer-meta">Артикул {item.supplierSku}</span>
            {item.shippingEta && <span className="offer-meta">Отгрузка {formatEta(item.shippingEta)}</span>}
          </>
        ) : (
          <NoOffer item={item} onRestore={onRestore} />
        )}
      </td>
      <td role="cell" className="cell-qty num" data-label="Кол-во">{item.quantity}&nbsp;{item.unit}</td>
      {hasOffer ? (
        <>
          <td role="cell" className="cell-price num" data-label="Цена">{formatMoney(item.unitPriceKopecks ?? 0)}</td>
          <td role="cell" className="cell-sum num" data-label="Сумма">{formatMoney(item.lineTotalKopecks ?? 0)}</td>
        </>
      ) : (
        <td role="cell" className="cell-noprice num" colSpan={2}>
          {item.status === 'excluded' ? 'Не входит в заказ' : hasTotal ? 'Цены пока нет, в итог не входит' : 'Цены пока нет'}
        </td>
      )}
    </tr>
  )
}

function NoOffer({ item, onRestore }: { item: OrderItem; onRestore?: () => void }) {
  switch (item.status) {
    case 'pending':
      return <span className="offer-state"><ClockIcon />Подбираем товар</span>
    case 'not_found':
      return <span className="offer-state"><QuestionIcon />Не нашли, ждём ваше решение</span>
    default:
      return (
        <>
          <span className="offer-state"><MinusIcon />Убрали по вашему решению</span>
          {onRestore && (
            <button type="button" className="link" onClick={onRestore}>Вернуть и искать дальше</button>
          )}
        </>
      )
  }
}
