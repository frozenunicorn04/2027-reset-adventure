import { useEffect, useMemo } from 'react'
import { WORLDS } from '../data/worlds'
import {
  applyMoves,
  assignmentKey,
  buildSchedule,
  formatGermanDate,
  resetDayLabel,
} from '../data/schedule'
import { useGame } from '../state/GameContext'
import { isQuestComplete, questTitle, todayKey } from '../state/logic'

interface ScheduleViewProps {
  onBack: () => void
  onOpenWorld: (worldId: string) => void
}

export function ScheduleView({ onBack, onOpenWorld }: ScheduleViewProps) {
  const { state, setScheduleMove } = useGame()
  const today = todayKey()
  const baseDays = useMemo(() => buildSchedule(), [])
  const days = useMemo(() => applyMoves(baseDays, state.scheduleMoves), [baseDays, state.scheduleMoves])

  const questIndex = useMemo(() => {
    const index = new Map<string, { quest: (typeof WORLDS)[number]['quests'][number]; worldId: string; worldTitle: string }>()
    for (const world of WORLDS) {
      for (const quest of world.quests) {
        index.set(quest.id, { quest, worldId: world.id, worldTitle: world.title })
      }
    }
    return index
  }, [])

  useEffect(() => {
    document.getElementById(`day-${today}`)?.scrollIntoView?.({ block: 'center' })
  }, [today])

  const upcoming = useMemo(() => {
    return days
      .flatMap((day) => day.assignments)
      .filter((assignment) => {
        if (assignment.date <= today) return false
        const entry = questIndex.get(assignment.questId)
        return entry ? !isQuestComplete(entry.quest, state) : false
      })
      .slice(0, 2)
  }, [days, today, questIndex, state])

  return (
    <div className="schedule-view">
      <button type="button" className="back-button" onClick={onBack}>
        ← Zurück zur Spielkarte
      </button>
      <header className="world-header schedule-header">
        <span className="world-icon" aria-hidden>📅</span>
        <div>
          <h2>Dein Reset-Zeitplan</h2>
          <p className="world-subtitle">
            Heute ist {formatGermanDate(today)} – {resetDayLabel(today)}
          </p>
        </div>
      </header>
      <p className="schedule-intro">
        Dein Plan passt sich dem <strong>echten Datum</strong> an: Morgen steht hier automatisch der nächste Tag. 🎀
        <strong>Dezember</strong> ist für alles da, was vor 2027 erledigt sein soll (Abschluss & analoge Kalender) –
        <strong> der Januar</strong> für den Rest, verdichtet bis spätestens 31.01. Alles lässt sich per Datumsfeld
        verschieben – <strong>der Plan ist eine Einladung, kein Rennen.</strong> Was zu viel wird, schiebst du einfach. 💛
      </p>
      {upcoming.length > 0 && (
        <section className="schedule-extra">
          <h3>✨ Wenn du heute noch Zeit & Energie hast</h3>
          <p className="schedule-note">
            Du darfst jederzeit mehr machen als geplant – ein Klick plant die Mission für heute ein. Nichts muss, alles darf. 💛
          </p>
          <ul className="schedule-quests">
            {upcoming.map((assignment) => {
              const entry = questIndex.get(assignment.questId)!
              const title = questTitle(entry.quest, state)
              const key = assignmentKey(assignment.questId, assignment.part)
              return (
                <li key={key} className="schedule-quest">
                  <div className="schedule-quest-main">
                    <strong>
                      {title}
                      {assignment.part === 2 ? ' (Fortsetzung)' : ''}
                    </strong>
                    <small>
                      {entry.worldTitle} · geplant: {formatGermanDate(assignment.date)}
                    </small>
                  </div>
                  <button type="button" onClick={() => setScheduleMove(key, today)}>
                    Heute einplanen ➕
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      <div className="schedule-days">
        {days.map((day) => {
          const isToday = day.date === today
          const isPast = day.date < today
          return (
            <section
              key={day.date}
              id={`day-${day.date}`}
              className={`schedule-day ${isToday ? 'today' : ''} ${day.rest ? 'rest' : ''} ${isPast ? 'past' : ''}`}
            >
              <header className="schedule-day-header">
                <strong>{formatGermanDate(day.date)}</strong>
                {isToday && <span className="today-badge">✨ Heute</span>}
                {day.rest && <span className="rest-badge">🛋️ Ruhetag</span>}
              </header>
              {day.note && <p className="schedule-note">{day.note}</p>}
              {isPast && !day.rest && (
                <p className="schedule-note">Vergangen – kein Verlust. Du kannst alles jederzeit nachholen. 🌷</p>
              )}
              <ul className="schedule-quests">
                {day.assignments.map((assignment) => {
                  const entry = questIndex.get(assignment.questId)
                  if (!entry) return null
                  const title = questTitle(entry.quest, state)
                  const done = isQuestComplete(entry.quest, state)
                  const key = assignmentKey(assignment.questId, assignment.part)
                  return (
                    <li key={key} className="schedule-quest">
                      <span className="schedule-quest-status">{done ? '✅' : '⬜'}</span>
                      <div className="schedule-quest-main">
                        <strong>
                          {title}
                          {assignment.part === 2 ? ' (Fortsetzung)' : ''}
                        </strong>
                        <small>{entry.worldTitle}</small>
                      </div>
                      <button type="button" onClick={() => onOpenWorld(entry.worldId)}>
                        Öffnen 🔗
                      </button>
                      <input
                        type="date"
                        value={assignment.date}
                        aria-label={`Verschieben: ${title}`}
                        onChange={(event) => setScheduleMove(key, event.target.value)}
                      />
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
      <p className="save-hint">
        🎁 Bonus-Quests sind freiwillig und stehen nicht im Plan – du darfst sie jederzeit machen. Jeder Tag enthält
        automatisch deine Care-Erinnerungen (Morgen, Hund, Trink-Pausen, Hyperfokus-Schutz …) ⏰💛
      </p>
    </div>
  )
}
