import { useCallback, useEffect, useState } from 'react'
import { isStage } from './domain/stages'
import type { Stage } from './domain/types'

/** Этап заявки, который соответствует учебным данным из задания. */
const SOURCE_STAGE: Stage = 'matching'

function readStage(): Stage {
  const value = new URLSearchParams(window.location.search).get('stage')
  return isStage(value) ? value : SOURCE_STAGE
}

/** Этап хранится в адресе страницы: ссылкой можно показать любое состояние. */
export function useStage(): [Stage, (stage: Stage) => void] {
  const [stage, setStage] = useState(readStage)

  useEffect(() => {
    const onPopState = () => setStage(readStage())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const change = useCallback((next: Stage) => {
    if (next === readStage()) return
    const url = new URL(window.location.href)
    url.searchParams.set('stage', next)
    window.history.pushState(null, '', url)
    setStage(next)
  }, [])

  return [stage, change]
}
