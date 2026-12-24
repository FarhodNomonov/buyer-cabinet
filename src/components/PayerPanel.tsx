import type { Payer } from '../domain/types'

export function PayerPanel({ payer }: { payer: Payer }) {
  const rows = [
    ['Плательщик', payer.name],
    ['ИНН', payer.inn],
    ['КПП', payer.kpp],
    ['Адрес', payer.address],
    ['Почта', payer.email],
  ]
  return (
    <section className="panel payer" aria-labelledby="payer-title">
      <h2 id="payer-title">Реквизиты покупателя</h2>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="fine">{payer.note}</p>
    </section>
  )
}
