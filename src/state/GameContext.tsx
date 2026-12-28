import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { FontChoice, GameState } from '../types'
import { createInitialState, loadState, saveState, todayKey } from './logic'

interface GameContextValue {
  state: GameState
  toggleStep: (stepId: string) => void
  setAnswer: (fieldId: string, value: string) => void
  toggleDailyCare: (itemId: string) => void
  setLowEnergy: (enabled: boolean) => void
  setBibleDay: (day: number) => void
  setChestReward: (chestIndex: number, reward: string) => void
  setFont: (font: FontChoice) => void
  setReminderTime: (id: string, time: string) => void
  setReminderEnabled: (id: string, enabled: boolean) => void
  setTimerSettings: (settings: Partial<GameState['timerSettings']>) => void
  logTimer: (kind: 'focus' | 'break', minutes: number) => void
  setScheduleMove: (key: string, date: string) => void
  setCustomTitle: (questId: string, title: string) => void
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
      setBibleDay: (day) =>
        setState((prev) => ({ ...prev, bibleDay: Math.min(365, Math.max(1, Math.floor(day))) })),
      setChestReward: (chestIndex, reward) =>
        setState((prev) => ({
          ...prev,
          chestRewards: { ...prev.chestRewards, [chestIndex]: reward },
        })),
      setFont: (font) => setState((prev) => ({ ...prev, font })),
      setReminderTime: (id, time) =>
        setState((prev) => ({ ...prev, reminderTimes: { ...prev.reminderTimes, [id]: time } })),
      setReminderEnabled: (id, enabled) =>
        setState((prev) => ({ ...prev, reminderEnabled: { ...prev.reminderEnabled, [id]: enabled } })),
      setTimerSettings: (settings) =>
        setState((prev) => ({ ...prev, timerSettings: { ...prev.timerSettings, ...settings } })),
      logTimer: (kind, minutes) =>
        setState((prev) => {
          const key = todayKey()
          const entry = prev.timerLog[key] ?? { focusMin: 0, breakMin: 0, sessions: 0 }
          const updated =
            kind === 'focus'
              ? { ...entry, focusMin: entry.focusMin + minutes, sessions: entry.sessions + 1 }
              : { ...entry, breakMin: entry.breakMin + minutes }
          return { ...prev, timerLog: { ...prev.timerLog, [key]: updated } }
        }),
      setScheduleMove: (key, date) =>
        setState((prev) => ({ ...prev, scheduleMoves: { ...prev.scheduleMoves, [key]: date } })),
      setCustomTitle: (questId, title) =>
        setState((prev) => ({
          ...prev,
          customTitles: { ...prev.customTitles, [questId]: title },
        })),
      importState: (imported) => setState(imported),
      resetAll: () => setState(createInitialState()),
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
