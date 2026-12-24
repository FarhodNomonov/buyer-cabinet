import { STAGES, isStage } from '../domain/stages'
import type { Stage } from '../domain/types'

interface Props {
  stage: Stage
  onChange: (stage: Stage) => void
}

/** Переключатель для проверяющего. В рабочем кабинете этап приходит с сервера. */
export function DemoBar({ stage, onChange }: Props) {
  return (
    <aside className="demo" aria-label="Управление прототипом">
      <div className="demo-inner">
        <p>Прототип: посмотрите заявку на разных этапах</p>
        <div className="demo-buttons" role="group" aria-label="Этап заявки">
          {STAGES.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={id === stage} onClick={() => onChange(id)}>
              {label}
            </button>
          ))}
        </div>
        <select
          className="demo-select"
          aria-label="Этап заявки"
          value={stage}
          onChange={(event) => isStage(event.target.value) && onChange(event.target.value)}
        >
          {STAGES.map(({ id, label }) => (
            <option key={id} value={id}>{label}</option>
          ))}
        </select>
      </div>
    </aside>
  )
}
