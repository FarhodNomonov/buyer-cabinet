import type { Ref } from 'react'
import { summarize } from '../domain/order'
import { STAGES, stageCopy } from '../domain/stages'
import type { Order, Stage } from '../domain/types'
import { CheckIcon } from './icons'

interface Props {
  stage: Stage
  order: Order
  headingRef: Ref<HTMLHeadingElement>
  onDecide: (stage: Stage) => void
}

export function StatusPanel({ stage, order, headingRef, onDecide }: Props) {
  const copy = stageCopy(stage, order)
  const { matched, open } = summarize(order)
  const current = STAGES.findIndex((item) => item.id === stage)

  return (
    <section className="status" aria-labelledby="status-title">
      <div role="status">
        <h2 id="status-title" ref={headingRef} tabIndex={-1}>{copy.title}</h2>
        <p className="status-text">{copy.text}</p>
      </div>

      <PipeRun order={order} />
      {matched.length > 0 && open.map((item) => (
        <a key={item.id} className="link jump" href={`#item-${item.id}`}>Показать позицию {item.id} в списке</a>
      ))}

      {stage === 'decision' && (
        <div className="decision">
          <div className="decision-buttons">
            <button type="button" className="button button-main" onClick={() => onDecide('confirmed')}>
              Оформить без неё
            </button>
            <button type="button" className="button" onClick={() => onDecide('matching')}>
              Искать дальше
            </button>
          </div>
          <p>Передумать можно до оплаты счёта.</p>
        </div>
      )}

      <dl className="todo">
        <div className={copy.needsAction ? 'todo-action' : undefined}>
          <dt>От вас</dt>
          <dd>{copy.you}</dd>
        </div>
        <div>
          <dt>Что дальше</dt>
          <dd>{copy.next}</dd>
        </div>
      </dl>

      <ol className="steps" aria-label="Этапы заявки">
        {STAGES.map(({ id, label, hint }, index) => {
          const state = index < current ? 'done' : index === current ? 'current' : 'next'
          return (
            <li key={id} className={`step step-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="step-mark">{state === 'done' ? <CheckIcon /> : index + 1}</span>
              <span className="step-label">
                {label}
                {state === 'done' && <span className="visually-hidden">, пройден</span>}
                {hint && state === 'next' && <small>{hint}</small>}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/** Участок трубы: один отрезок равен одной позиции, разрыв там, где товара пока нет. */
function PipeRun({ order }: { order: Order }) {
  const { matched, itemCount } = summarize(order)
  return (
    <div className="pipe" role="img" aria-label={`Товар подобран для ${matched.length} из ${itemCount} позиций`}>
      {order.items.map((item) => (
        <span key={item.id} className={`pipe-part pipe-${item.status}`}>{item.id}</span>
      ))}
    </div>
  )
}
