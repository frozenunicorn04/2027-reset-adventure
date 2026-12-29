import { afterEach, describe, expect, it } from 'vitest'
import {
  beginResetSession,
  endResetSession,
  markResetSessionNudged,
  pauseResetSession,
  shouldNudgeResetSession,
  tickResetSession,
} from './activity'
import { createInitialState, loadState, pauseRestoredActivity, saveState, todayKey } from './logic'

function at(time: string): Date {
  return new Date(`2026-12-28T${time}:00Z`)
}

afterEach(() => {
  localStorage.clear()
})

describe('Reset-Zeitprotokoll', () => {
  it('zählt aktive Zeit und schließt eine Session im Tageslog ab', () => {
    let state = createInitialState()
    state = beginResetSession(state, 'closing-chapters', at('08:00'))
    state = tickResetSession(state, at('08:30'))
    expect(state.resetActivity.current?.elapsedSeconds).toBe(1800)
    state = endResetSession(state, at('08:30'))
    expect(state.resetActivity.current).toBeNull()
    expect(state.resetActivity.days[todayKey(at('08:30'))]).toEqual({ activeSeconds: 1800, sessions: 1 })
  })

  it('zählt pausierte Zeit nicht und setzt dieselbe Session fort', () => {
    let state = createInitialState()
    state = beginResetSession(state, 'closing-chapters', at('08:00'))
    state = pauseResetSession(state, at('08:30'))
    state = tickResetSession(state, at('09:00'))
    expect(state.resetActivity.current?.elapsedSeconds).toBe(1800)
    state = beginResetSession(state, 'closing-chapters', at('09:00'))
    state = tickResetSession(state, at('09:15'))
    expect(state.resetActivity.current?.elapsedSeconds).toBe(2700)
    state = endResetSession(state, at('09:15'))
    expect(state.resetActivity.days[todayKey(at('09:15'))]).toEqual({ activeSeconds: 2700, sessions: 1 })
  })

  it('schließt die vorige Welt ab, bevor eine neue Session beginnt', () => {
    let state = createInitialState()
    state = beginResetSession(state, 'closing-chapters', at('08:00'))
    state = beginResetSession(state, 'faith-spiritual-life', at('08:20'))
    expect(state.resetActivity.current?.worldId).toBe('faith-spiritual-life')
    expect(state.resetActivity.days[todayKey(at('08:20'))]).toEqual({ activeSeconds: 1200, sessions: 2 })
    state = endResetSession(state, at('08:30'))
    expect(state.resetActivity.days[todayKey(at('08:30'))]).toEqual({ activeSeconds: 1800, sessions: 2 })
  })

  it('übernimmt beim erneuten Öffnen keine Zeit aus der geschlossenen App', () => {
    let state = createInitialState()
    state = beginResetSession(state, 'closing-chapters', at('08:00'))
    state = tickResetSession(state, at('08:30'))
    saveState(state)
    const loaded = loadState()
    expect(loaded.resetActivity.current?.running).toBe(false)
    expect(loaded.resetActivity.current?.elapsedSeconds).toBe(1800)
    const resumed = beginResetSession(loaded, 'closing-chapters', at('09:00'))
    const later = tickResetSession(resumed, at('09:15'))
    expect(later.resetActivity.current?.elapsedSeconds).toBe(2700)
  })

  it('pausiert auch eine beim Import noch als laufend markierte Session', () => {
    let state = createInitialState()
    state = beginResetSession(state, 'closing-chapters', at('08:00'))
    state = tickResetSession(state, at('08:30'))
    const restored = pauseRestoredActivity(state)
    expect(restored.resetActivity.current?.running).toBe(false)
    expect(restored.resetActivity.current?.elapsedSeconds).toBe(1800)
    const resumed = beginResetSession(restored, 'closing-chapters', at('09:00'))
    const later = tickResetSession(resumed, at('09:15'))
    expect(later.resetActivity.current?.elapsedSeconds).toBe(2700)
  })
})

describe('Pausen-Erinnerung', () => {
  it('erinnert nach dem eingestellten Intervall und wiederholt sich erst später', () => {
    let state = createInitialState()
    state.careSettings.breakAfterMin = 45
    state.careSettings.repeatEveryMin = 30
    state = beginResetSession(state, 'closing-chapters', at('08:00'))
    expect(shouldNudgeResetSession(state.resetActivity.current, state.careSettings, at('08:44'))).toBe(false)
    expect(shouldNudgeResetSession(state.resetActivity.current, state.careSettings, at('08:45'))).toBe(true)
    state = markResetSessionNudged(state, at('08:45'))
    expect(shouldNudgeResetSession(state.resetActivity.current, state.careSettings, at('09:00'))).toBe(false)
    expect(shouldNudgeResetSession(state.resetActivity.current, state.careSettings, at('09:15'))).toBe(true)
  })
})
