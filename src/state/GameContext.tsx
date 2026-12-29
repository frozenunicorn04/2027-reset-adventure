import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { FontChoice, GameState, PersonalDayItem } from '../types'
import { createInitialState, loadState, pauseRestoredActivity, saveState, todayKey } from './logic'
import {
  beginResetSession,
  endResetSession,
  markResetSessionNudged,
  pauseResetSession,
  tickResetSession,
} from './activity'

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
  addPersonalItem: (text: string, kind: PersonalDayItem['kind'], remindAt?: string) => void
  togglePersonalItem: (id: string) => void
  deletePersonalItem: (id: string) => void
  setCareSettings: (settings: Partial<GameState['careSettings']>) => void
  beginActivity: (worldId: string) => void
  pauseActivity: () => void
  endActivity: () => void
  tickActivity: () => void
  markActivityNudged: () => void
  importState: (state: GameState) => void
  resetAll: () => void
}

const GameContext = createContext<GameContextValue | null>(null)

function newPersonalItemId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `personal-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(loadState)

  useEffect(() => {
    saveState(state)
  }, [state])

  const beginActivity = useCallback((worldId: string) => {
    setState((prev) => beginResetSession(prev, worldId))
  }, [])
  const pauseActivity = useCallback(() => {
    setState((prev) => pauseResetSession(prev))
  }, [])
  const endActivity = useCallback(() => {
    setState((prev) => endResetSession(prev))
  }, [])
  const tickActivity = useCallback(() => {
    setState((prev) => tickResetSession(prev))
  }, [])
  const markActivityNudged = useCallback(() => {
    setState((prev) => markResetSessionNudged(prev))
  }, [])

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
      addPersonalItem: (text, kind, remindAt) =>
        setState((prev) => {
          const trimmed = text.trim()
          if (!trimmed) return prev
          const item: PersonalDayItem = {
            id: newPersonalItemId(),
            date: todayKey(),
            text: trimmed,
            kind,
            done: false,
            createdAt: new Date().toISOString(),
            ...(remindAt ? { remindAt } : {}),
          }
          return { ...prev, personalItems: [...prev.personalItems, item] }
        }),
      togglePersonalItem: (id) =>
        setState((prev) => ({
          ...prev,
          personalItems: prev.personalItems.map((item) =>
            item.id === id ? { ...item, done: !item.done } : item,
          ),
        })),
      deletePersonalItem: (id) =>
        setState((prev) => ({
          ...prev,
          personalItems: prev.personalItems.filter((item) => item.id !== id),
        })),
      setCareSettings: (settings) =>
        setState((prev) => {
          const next = { ...prev.careSettings, ...settings }
          return {
            ...prev,
            careSettings: {
              ...next,
              breakAfterMin: Math.min(180, Math.max(5, Math.round(next.breakAfterMin) || 45)),
              repeatEveryMin: Math.min(120, Math.max(5, Math.round(next.repeatEveryMin) || 30)),
            },
          }
        }),
      beginActivity,
      pauseActivity,
      endActivity,
      tickActivity,
      markActivityNudged,
      importState: (imported) => setState(pauseRestoredActivity(imported)),
      resetAll: () => setState(createInitialState()),
    }),
    [state, beginActivity, pauseActivity, endActivity, tickActivity, markActivityNudged],
  )

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame muss innerhalb von GameProvider verwendet werden.')
  return ctx
}
