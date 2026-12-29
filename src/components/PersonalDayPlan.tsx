import { useState, type FormEvent } from 'react'
import { useGame } from '../state/GameContext'
import { todayKey } from '../state/logic'
import type { PersonalDayItem } from '../types'

interface PersonalDayPlanProps {
  compact?: boolean
}

export function PersonalDayPlan({ compact = false }: PersonalDayPlanProps) {
  const { state, addPersonalItem, togglePersonalItem, deletePersonalItem } = useGame()
  const [text, setText] = useState('')
  const [kind, setKind] = useState<PersonalDayItem['kind']>('todo')
  const [remindAt, setRemindAt] = useState('')
  const today = todayKey()
  const items = state.personalItems
    .filter((item) => item.date === today)
    .sort((a, b) => Number(a.done) - Number(b.done) || a.createdAt.localeCompare(b.createdAt))
  const todos = items.filter((item) => item.kind === 'todo')
  const wants = items.filter((item) => item.kind === 'want')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!text.trim()) return
    addPersonalItem(text, kind, remindAt || undefined)
    setText('')
    setRemindAt('')
  }

  const renderItems = (entries: PersonalDayItem[]) => (
    <ul className="personal-day-items">
      {entries.map((item) => (
        <li key={item.id} className={item.done ? 'personal-item-done' : undefined}>
          <label className="step-label">
            <input
              type="checkbox"
              checked={item.done}
              onChange={() => togglePersonalItem(item.id)}
              aria-label={item.text}
            />
            <span>
              {item.kind === 'want' ? '🌷' : '⭐'} {item.text}
              {item.remindAt && <small> · ⏰ {item.remindAt} Uhr</small>}
            </span>
          </label>
          {!compact && (
            <button
              type="button"
              className="icon-button"
              onClick={() => deletePersonalItem(item.id)}
              aria-label={`${item.text} löschen`}
            >
              ✕
            </button>
          )}
        </li>
      ))}
    </ul>
  )

  if (compact) {
    return (
      <section className="personal-day compact" aria-label="Deine persönlichen Tagespunkte">
        <h3>🌷 Was du dir für heute notiert hast</h3>
        {items.length > 0 ? renderItems([...wants, ...todos]) : (
          <p className="save-hint">Noch nichts eingetragen. In Daily Care → „Mein Tag“ kannst du Wünsche und To-dos sammeln.</p>
        )}
      </section>
    )
  }

  return (
    <section className="personal-day" aria-label="Mein Tag außerhalb des Resets">
      <h3>🗓️ Mein Tag außerhalb des Resets</h3>
      <p className="save-hint">
        Sammle hier, was heute zusätzlich passieren muss und worauf du Lust hast. Diese Punkte geben keine XP und
        werden nicht als Reset-Quests gezählt.
      </p>
      <form className="personal-day-form" onSubmit={submit}>
        <label className="field-label">
          <span>Neuer Punkt für meinen Tag</span>
          <input
            type="text"
            value={text}
            placeholder="z. B. Sims spielen, Arzttermin, Wäsche …"
            onChange={(event) => setText(event.target.value)}
          />
        </label>
        <div className="personal-day-form-row">
          <label>
            <span>Art</span>
            <select value={kind} onChange={(event) => setKind(event.target.value as PersonalDayItem['kind'])}>
              <option value="todo">⭐ Das muss ich erledigen</option>
              <option value="want">🌷 Darauf habe ich Lust</option>
            </select>
          </label>
          <label>
            <span>Erinnerung (optional)</span>
            <input type="time" value={remindAt} onChange={(event) => setRemindAt(event.target.value)} />
          </label>
          <button type="submit">Hinzufügen ➕</button>
        </div>
      </form>
      {items.length === 0 && <p className="save-hint">Noch nichts eingetragen. Auch ein einziger Punkt reicht. 💛</p>}
      {todos.length > 0 && (
        <div className="personal-day-group">
          <h4>⭐ Das möchte ich heute erledigen</h4>
          {renderItems(todos)}
        </div>
      )}
      {wants.length > 0 && (
        <div className="personal-day-group">
          <h4>🌷 Darauf habe ich heute Lust</h4>
          {renderItems(wants)}
        </div>
      )}
    </section>
  )
}
