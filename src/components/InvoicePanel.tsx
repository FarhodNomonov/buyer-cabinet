import { acrossPositions, formatEta, formatMoney, forPositions, positions } from '../domain/format'
import { shippingGroups, summarize } from '../domain/order'
import { PAYMENT_LABEL } from '../domain/stages'
import type { Order } from '../domain/types'
import { CheckIcon, ClockIcon, DownloadIcon } from './icons'

interface Props {
  order: Order
  /** Счёт сейчас главное действие на странице. */
  highlight: boolean
}

export function InvoicePanel({ order, highlight }: Props) {
  const { matched, open, totalKopecks, isFinal } = summarize(order)
  const { invoice, paymentStatus } = order

  return (
    <section className="panel invoice" aria-labelledby="invoice-title">
      <h2 id="invoice-title">{isFinal ? 'Итог заказа' : 'Предварительный итог'}</h2>

      {matched.length > 0 ? (
        <>
          <p className="total">{formatMoney(totalKopecks)}</p>
          <p className="total-note">
            {isFinal
              ? `За ${positions(matched.length)}. Сумма окончательная.`
              : `Это сумма ${acrossPositions(matched.length)} с ценой. Ещё ${positions(open.length)} без цены: если найдём товар, итог изменится.`}
          </p>
        </>
      ) : (
        <p className="total-note">Сумма появится, когда подберём первые товары.</p>
      )}

      <p className={`payment payment-${paymentStatus}`}>
        <span>Оплата</span>
        <strong>
          {paymentStatus === 'paid' ? <CheckIcon /> : <ClockIcon />}
          {PAYMENT_LABEL[paymentStatus]}
        </strong>
      </p>

      {invoice && (
        <>
          <a
            className={highlight ? 'button button-main button-wide' : 'button button-wide'}
            href={`${import.meta.env.BASE_URL}${invoice.filename}`}
            download={`Счёт ${invoice.number}.pdf`}
          >
            <DownloadIcon />
            Скачать счёт, PDF
          </a>
          <p className="fine">Счёт {invoice.number} {forPositions(matched.length)}. {invoice.note}</p>
        </>
      )}

      {matched.length > 0 && (
        <div className="shipping">
          <h3>Когда отгрузим</h3>
          <ul>
            {shippingGroups(matched).map(({ eta, count }) => (
              <li key={eta}>
                <span>{positions(count)}</span>
                <span>{formatEta(eta)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
