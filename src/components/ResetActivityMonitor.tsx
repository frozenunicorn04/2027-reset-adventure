import { useEffect, useState } from 'react'
import { WORLDS } from '../data/worlds'
import { useGame } from '../state/GameContext'
import { todayKey } from '../state/logic'
import { resetDaySeconds, sessionElapsedSeconds, shouldNudgeResetSession } from '../state/activity'
import { CareChecklist } from './CareChecklist'
import { PersonalDayPlan } from './PersonalDayPlan'

interface ResetActivityMonitorProps {
  activeWorldId: string | null
  onOpenDailyCare: () => void
  suspended?: boolean
}

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  if (minutes < 1) return 'unter 1 Min'
  const hours = Math.floor(minutes / 60)
  return hours > 0 ? `${hours} Std ${minutes % 60} Min` : `${minutes} Min`
}

export function ResetActivityMonitor({ activeWorldId, onOpenDailyCare, suspended = false }: ResetActivityMonitorProps) {
  const {
    state,
    beginActivity,
    pauseActivity,
    endActivity,
    tickActivity,
    markActivityNudged,
  } = useGame()
  const [breakOpen, setBreakOpen] = useState(false)
  const [now, setNow] = useState(() => new Date())
  const current = state.resetActivity.current
  const world = current ? WORLDS.find((entry) => entry.id === current.worldId) : undefined
  const elapsed = current ? sessionElapsedSeconds(current, now) : 0
  const dayTotal = resetDaySeconds(state, todayKey(now), now)

  useEffect(() => {
    if (!activeWorldId) endActivity()
    else if (suspended || breakOpen) pauseActivity()
    else if (document.visibilityState !== 'hidden') beginActivity(activeWorldId)
  }, [activeWorldId, suspended, breakOpen, beginActivity, pauseActivity, endActivity])

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') pauseActivity()
      else if (activeWorldId && !suspended && !breakOpen) beginActivity(activeWorldId)
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [activeWorldId, suspended, breakOpen, beginActivity, pauseActivity])

  useEffect(() => {
    const interval = setInterval(() => {
      const timestamp = new Date()
      tickActivity()
      setNow(timestamp)
      if (!suspended && !breakOpen && shouldNudgeResetSession(current, state.careSettings, timestamp)) {
        markActivityNudged()
        setBreakOpen(true)
      }
    }, 15000)
    return () => clearInterval(interval)
  }, [tickActivity, current, state.careSettings, suspended, breakOpen, markActivityNudged])

  const closeForLater = () => setBreakOpen(false)
  const finishSession = () => {
    endActivity()
    setBreakOpen(false)
  }
  const openCarePause = () => {
    pauseActivity()
    setBreakOpen(false)
    onOpenDailyCare()
  }

  return (
    <>
      {current && world && (
        <div className="reset-session-bar" role="status" aria-label="Aktuelle Reset-Zeit">
          <span>
            🐇 <strong>{world.title}</strong> · {current.running ? 'Reset-Zeit läuft' : 'Reset-Zeit pausiert'}
          </span>
          <span>⏱️ Diese Session: {formatDuration(elapsed)} · heute: {formatDuration(dayTotal)}</span>
          <div className="reset-session-actions">
            <button
              type="button"
              onClick={() => (current.running ? pauseActivity() : beginActivity(current.worldId))}
            >
              {current.running ? 'Pause ⏸️' : 'Weiter ▶️'}
            </button>
            <button type="button" onClick={finishSession}>Beenden ✓</button>
          </div>
        </div>
      )}
      {breakOpen && current && world && (
        <div className="chest-backdrop care-break-backdrop">
          <div className="chest-modal care-break-modal" role="dialog" aria-label="Pause und dein Tag" aria-modal="true">
            <div className="sidekick-panel-header">
              <strong>⏸️ {formatDuration(elapsed)} Reset-Zeit – kurz bei dir ankommen</strong>
            </div>
            <p className="chest-message">
              Es ist <strong>{now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr</strong>.
              Du bist gerade in <strong>„{world.title}“</strong>. Der Reset läuft nicht weg. Vielleicht sind jetzt
              Wasser, eine echte Pause oder einer deiner eigenen Tagespunkte dran. 💛
            </p>
            <CareChecklist itemIds={['dc-drink', 'dc-food', 'dc-break']} limit={3} />
            <PersonalDayPlan compact />
            <div className="reminder-buttons care-check-buttons">
              <button type="button" onClick={openCarePause}>Pause machen & Daily Care öffnen 🫖</button>
              <button type="button" onClick={closeForLater}>Später wieder erinnern ⏰</button>
              <button type="button" onClick={finishSession}>Session beenden ✓</button>
            </div>
            <p className="save-hint reminder-hint">
              Zeit und Erinnerungen laufen nur, solange die App geöffnet und sichtbar ist. Pausen geben keine XP und
              kosten keinen Fortschritt.
            </p>
          </div>
        </div>
      )}
    </>
  )
}
