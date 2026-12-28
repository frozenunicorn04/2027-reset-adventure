import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { GameState } from '../types'
import { loadState, saveState, todayKey } from './logic'

interface GameContextValue {
  state: GameState
  toggleStep: (stepId: string) => void
  setAnswer: (fieldId: string, value: string) => void
  toggleDailyCare: (itemId: string) => void
  setLowEnergy: (enabled: boolean) => void
  importState: (state: GameState) => void
  resetAll: () => void
}

const GameContext = createContext<GameContextValue | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(loadState)

  useEffect(() => {
    saveState(state)
  }, [state])

  const value = useMemo<GameContextValue>(
    () => ({
      state,
      toggleStep: (stepId) =>
        setState((prev) => ({
          ...prev,
          stepsDone: { ...prev.stepsDone, [stepId]: !prev.stepsDone[stepId] },
        })),
      setAnswer: (fieldId, value) =>
        setState((prev) => ({ ...prev, answers: { ...prev.answers, [fieldId]: value } })),
      toggleDailyCare: (itemId) =>
        setState((prev) => {
          const key = todayKey()
          const day = { ...(prev.dailyCare[key] ?? {}) }
          day[itemId] = !day[itemId]
          return { ...prev, dailyCare: { ...prev.dailyCare, [key]: day } }
        }),
      setLowEnergy: (enabled) => setState((prev) => ({ ...prev, lowEnergy: enabled })),
      importState: (imported) => setState(imported),
      resetAll: () => setState({ ...loadState(), stepsDone: {}, answers: {}, dailyCare: {} }),
    }),
    [state],
  )

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame muss innerhalb von GameProvider verwendet werden.')
  return ctx
}
