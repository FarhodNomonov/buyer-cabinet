import { useMemo, useRef } from 'react'
import { DemoBar } from './components/DemoBar'
import { InvoicePanel } from './components/InvoicePanel'
import { ItemsTable } from './components/ItemsTable'
import { PayerPanel } from './components/PayerPanel'
import { StatusPanel } from './components/StatusPanel'
import { sourceOrder } from './data'
import { orderAtStage } from './domain/order'
import type { Stage } from './domain/types'
import { useStage } from './useStage'

export function App() {
  const [stage, setStage] = useStage()
  const order = useMemo(() => orderAtStage(sourceOrder, stage), [stage])
  const statusHeading = useRef<HTMLHeadingElement>(null)

  /** После решения покупателя кнопка исчезает, поэтому фокус переносим на новый статус. */
  const decide = (next: Stage) => {
    setStage(next)
    statusHeading.current?.focus()
  }

  return (
    <>
      <DemoBar stage={stage} onChange={setStage} />
      <div className="page">
        <header className="page-head">
          <h1>Заявка № {order.number}</h1>
          <p>{order.payer.name}</p>
        </header>
        <main className="layout">
          <div className="column">
            <StatusPanel stage={stage} order={order} headingRef={statusHeading} onDecide={decide} />
            <ItemsTable order={order} onRestore={() => decide('matching')} />
          </div>
          <div className="column">
            <InvoicePanel order={order} highlight={stage === 'confirmed'} />
            <PayerPanel payer={order.payer} />
          </div>
        </main>
      </div>
    </>
  )
}
