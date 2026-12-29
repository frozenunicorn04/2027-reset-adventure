import type { GameState, ResetSession } from '../types'
import { todayKey } from './logic'

function elapsedBetween(session: ResetSession, now: Date): number {
  if (!session.running) return 0
  const lastUpdated = Date.parse(session.lastUpdatedAt)
  if (!Number.isFinite(lastUpdated)) return 0
  return Math.max(0, Math.floor((now.getTime() - lastUpdated) / 1000))
}

export function sessionElapsedSeconds(session: ResetSession, now: Date = new Date()): number {
  return session.elapsedSeconds + elapsedBetween(session, now)
}

export function tickResetSession(state: GameState, now: Date = new Date()): GameState {
  const current = state.resetActivity.current
  if (!current?.running) return state
  const delta = elapsedBetween(current, now)
  if (delta <= 0) return state
  return {
    ...state,
    resetActivity: {
      ...state.resetActivity,
      current: {
        ...current,
        elapsedSeconds: current.elapsedSeconds + delta,
        lastUpdatedAt: now.toISOString(),
      },
    },
  }
}

function finishCurrentSession(state: GameState, now: Date): GameState {
  const current = state.resetActivity.current
  if (!current) return state
  const ticked = tickResetSession(state, now)
  const session = ticked.resetActivity.current
  if (!session) return ticked
  const key = session.startedAt.slice(0, 10)
  const day = ticked.resetActivity.days[key] ?? { activeSeconds: 0, sessions: 0 }
  return {
    ...ticked,
    resetActivity: {
      current: null,
      days: {
        ...ticked.resetActivity.days,
        [key]: { ...day, activeSeconds: day.activeSeconds + session.elapsedSeconds },
      },
    },
  }
}

export function beginResetSession(state: GameState, worldId: string, now: Date = new Date()): GameState {
  const current = state.resetActivity.current
  if (current?.worldId === worldId) {
    if (current.running) return state
    return {
      ...state,
      resetActivity: {
        ...state.resetActivity,
        current: {
          ...current,
          running: true,
          lastUpdatedAt: now.toISOString(),
          lastNudgeAt: now.toISOString(),
        },
      },
    }
  }

  const finished = finishCurrentSession(state, now)
  const key = todayKey(now)
  const day = finished.resetActivity.days[key] ?? { activeSeconds: 0, sessions: 0 }
  return {
    ...finished,
    resetActivity: {
      current: {
        worldId,
        startedAt: now.toISOString(),
        elapsedSeconds: 0,
        running: true,
        lastUpdatedAt: now.toISOString(),
      },
      days: {
        ...finished.resetActivity.days,
        [key]: { ...day, sessions: day.sessions + 1 },
      },
    },
  }
}

export function pauseResetSession(state: GameState, now: Date = new Date()): GameState {
  const ticked = tickResetSession(state, now)
  const current = ticked.resetActivity.current
  if (!current?.running) return ticked
  return {
    ...ticked,
    resetActivity: {
      ...ticked.resetActivity,
      current: { ...current, running: false, lastUpdatedAt: now.toISOString() },
    },
  }
}

export function endResetSession(state: GameState, now: Date = new Date()): GameState {
  return finishCurrentSession(state, now)
}

export function markResetSessionNudged(state: GameState, now: Date = new Date()): GameState {
  const ticked = tickResetSession(state, now)
  const current = ticked.resetActivity.current
  if (!current) return ticked
  return {
    ...ticked,
    resetActivity: {
      ...ticked.resetActivity,
      current: { ...current, lastNudgeAt: now.toISOString() },
    },
  }
}

export function shouldNudgeResetSession(
  session: ResetSession | null,
  settings: GameState['careSettings'],
  now: Date = new Date(),
): boolean {
  if (!session?.running || !settings.breakEnabled) return false
  if (sessionElapsedSeconds(session, now) < settings.breakAfterMin * 60) return false
  if (!session.lastNudgeAt) return true
  const lastNudge = Date.parse(session.lastNudgeAt)
  if (!Number.isFinite(lastNudge)) return true
  return now.getTime() - lastNudge >= settings.repeatEveryMin * 60 * 1000
}

export function resetDaySeconds(state: GameState, key: string, now: Date = new Date()): number {
  const logged = state.resetActivity.days[key]?.activeSeconds ?? 0
  const current = state.resetActivity.current
  const active =
    current && current.startedAt.slice(0, 10) === key ? sessionElapsedSeconds(current, now) : 0
  return logged + active
}
