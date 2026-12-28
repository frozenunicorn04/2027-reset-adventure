import { useEffect, useState } from 'react'
import { useGame } from '../state/GameContext'

const TIMER_KEY = 'reset-adventure-2027:timer:v1'

interface StoredTimer {
  mode: 'focus' | 'break'
  remaining: number
  running: boolean
  endsAt: number | null
}

function loadTimer(): StoredTimer | null {
  try {
    const raw = localStorage.getItem(TIMER_KEY)
    return raw ? (JSON.parse(raw) as StoredTimer) : null
  } catch {
    return null
  }
}

export function FocusTimer() {
  const { state, logTimer } = useGame()
  const { focusMin, breakMin, visible } = state.timerSettings
  const [initial] = useState(() => loadTimer())
  const [mode, setMode] = useState<'focus' | 'break'>(initial?.mode ?? 'focus')
  const [remaining, setRemaining] = useState(() => {
    if (!initial) return focusMin * 60
    if (initial.running && initial.endsAt) {
      return Math.max(0, Math.round((initial.endsAt - Date.now()) / 1000))
    }
    return initial.remaining
  })
  const [running, setRunning] = useState(initial?.running ?? false)
  const [endsAt, setEndsAt] = useState<number | null>(initial?.endsAt ?? null)
  const [completed, setCompleted] = useState<'focus' | 'break' | null>(null)

  useEffect(() => {
    localStorage.setItem(TIMER_KEY, JSON.stringify({ mode, remaining, running, endsAt }))
  }, [mode, remaining, running, endsAt])

  useEffect(() => {
    if (!running || !endsAt) return
    const interval = setInterval(() => {
      const left = Math.max(0, Math.round((endsAt - Date.now()) / 1000))
      setRemaining(left)
      if (left <= 0) {
        setRunning(false)
        setEndsAt(null)
        setCompleted(mode)
        logTimer(mode, mode === 'focus' ? focusMin : breakMin)
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [running, endsAt, mode, focusMin, breakMin, logTimer])

  if (!visible) return null

  const duration = (target: 'focus' | 'break') => (target === 'focus' ? focusMin : breakMin) * 60

  const startPause = () => {
    if (running) {
      setRunning(false)
      setEndsAt(null)
    } else {
      const target = Date.now() + remaining * 1000
      setEndsAt(target)
      setRunning(true)
    }
  }

  const switchMode = (target: 'focus' | 'break') => {
    setMode(target)
    setRemaining(duration(target))
    setRunning(false)
    setEndsAt(null)
  }

  const reset = () => {
    setRemaining(duration(mode))
    setRunning(false)
    setEndsAt(null)
  }

  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  return (
    <>
      <div className="focus-timer" aria-label="Pomodoro-Timer">
        <span className="timer-mode">{mode === 'focus' ? '🎯 Fokus-Zeit' : '⏸️ Pause'}</span>
        <span className="timer-display">{display}</span>
        <div className="timer-buttons">
          <button type="button" onClick={startPause}>
            {running ? 'Pause ⏸️' : 'Start ▶️'}
          </button>
          <button type="button" onClick={reset} aria-label="Timer zurücksetzen">
            ↺
          </button>
        </div>
        <div className="timer-buttons">
          <button type="button" onClick={() => switchMode('focus')} disabled={mode === 'focus'}>
            Fokus {focusMin} Min
          </button>
          <button type="button" onClick={() => switchMode('break')} disabled={mode === 'break'}>
            Pause {breakMin} Min
          </button>
        </div>
      </div>
      {completed && (
        <div className="chest-backdrop">
          <div className="chest-modal" role="dialog" aria-label="Timer fertig">
            <div className="sidekick-panel-header">
              <strong>{completed === 'focus' ? '⏸️ Zeit für eine Pause!' : '🌷 Pause vorbei!'}</strong>
              <button type="button" className="icon-button" onClick={() => setCompleted(null)} aria-label="Timer-Hinweis schließen">
                ✕
              </button>
            </div>
            <p className="chest-message">
              {completed === 'focus'
                ? 'Deine Fokus-Zeit ist um – ich habe sie für dich notiert! 💛 Ganz kurz durchatmen, trinken, strecken. 💧 Und ganz lieb gefragt: Gibt es etwas anderes, das du eigentlich machen wolltest? 💭 Der Reset läuft nicht weg. 🐇'
                : 'Deine Pause ist vorbei und wurde notiert. 🌷💛 Bereit für den nächsten kleinen Schritt? Du musst nicht – aber du darfst. 🐇✨'}
            </p>
            <div className="reminder-buttons">
              <button
                type="button"
                onClick={() => {
                  const next = completed === 'focus' ? 'break' : 'focus'
                  setCompleted(null)
                  switchMode(next)
                  setRemaining(duration(next))
                  setEndsAt(Date.now() + duration(next) * 1000)
                  setRunning(true)
                }}
              >
                {completed === 'focus' ? 'Pause starten ⏸️' : 'Weiter machen ▶️'}
              </button>
              <button type="button" onClick={() => setCompleted(null)}>
                {completed === 'focus' ? 'Später 💛' : 'Noch kurz pausieren 🌷'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
