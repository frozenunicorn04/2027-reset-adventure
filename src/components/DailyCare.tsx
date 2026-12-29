import { DAILY_CARE_GROUPS } from '../data/worlds'
import { useGame } from '../state/GameContext'
import { todayKey } from '../state/logic'
import { PersonalDayPlan } from './PersonalDayPlan'

interface DailyCareProps {
  onBack: () => void
}

export function DailyCare({ onBack }: DailyCareProps) {
  const { state, toggleDailyCare } = useGame()
  const day = state.dailyCare[todayKey()] ?? {}
  const intention = state.answers[`intention-${todayKey()}`]
  const priority = state.answers[`priority-${todayKey()}`]

  return (
    <div className="daily-care">
      <button type="button" className="back-button" onClick={onBack}>
        ← Zurück zur Spielkarte
      </button>
      <header className="world-header daily-header">
        <span className="world-icon" aria-hidden>🫖</span>
        <div>
          <h2>Daily Care</h2>
          <p className="world-subtitle">Dein Alltag läuft parallel – und das ist genau richtig so.</p>
        </div>
      </header>
      {intention && (
        <p className="intention-banner">
          ✨ Heute möchtest du: <strong>{intention}</strong>
          {priority && (
            <>
              {' '}
              · ⭐ Wichtigster Punkt: <strong>{priority}</strong>
            </>
          )}
        </p>
      )}
      <div className="daily-protection-note">
        <p>
          <strong>Daily Care ist kein Punktesystem.</strong> Essen, Schlafen, Pausen, Hygiene und Gebet geben
          <strong> keine XP</strong>, sind <strong>keine Quest-Bedingung</strong> und niemand muss sie sich verdienen.
          Was du heute nicht schaffst, kostet dich keinen Fortschritt. Diese Häkchen sind nur eine sanfte
          Erinnerung für dich selbst – heute, nicht für immer.
        </p>
      </div>
      <PersonalDayPlan />
      <div className="daily-groups">
        {DAILY_CARE_GROUPS.map((group) => (
          <section key={group.id} className="daily-group">
            <h3>
              {group.icon} {group.title}
            </h3>
            <ul>
              {group.items.map((item) => (
                <li key={item.id}>
                  <label className="step-label">
                    <input
                      type="checkbox"
                      checked={day[item.id] === true}
                      onChange={() => toggleDailyCare(item.id)}
                    />
                    <span className={day[item.id] ? 'step-done' : undefined}>{item.label}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="save-hint">
        Die Häkchen gelten nur für heute ({todayKey()}) und werden automatisch gespeichert. Morgen beginnt ein neuer,
        leerer Tag – ohne Streaks und ohne Verlust.
      </p>
    </div>
  )
}
