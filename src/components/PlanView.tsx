import { useGame } from '../state/GameContext'
import { todayKey } from '../state/logic'

interface PlanViewProps {
  onBack: () => void
}

const GOAL_FIELDS: { id: string; label: string; emoji: string }[] = [
  { id: 'zl-faith', label: 'Faith', emoji: '🕊️' },
  { id: 'zl-organization', label: 'Organization', emoji: '🗂️' },
  { id: 'zl-dreams', label: 'Dreams', emoji: '💭' },
  { id: 'zl-health', label: 'Health', emoji: '💗' },
  { id: 'zl-finances', label: 'Finances', emoji: '🪙' },
  { id: 'zl-creativity', label: 'Creativity', emoji: '🎨' },
  { id: 'zl-relationships', label: 'Relationships', emoji: '💞' },
]

export function PlanView({ onBack }: PlanViewProps) {
  const { state } = useGame()
  const answers = state.answers
  const vision = answers['lw-vision']
  const word = answers['lw-wort']
  const board = answers['vb-format']
  const projects = answers['bp2-projekte']
  const january = answers['jp-notizen']
  const steps = answers['es2-schritte']
  const goals = GOAL_FIELDS.map((field) => ({ ...field, value: answers[field.id] })).filter(
    (field) => field.value && field.value.trim().length > 0,
  )
  const isEmpty = !vision && !word && goals.length === 0 && !projects && !january && !steps

  return (
    <div className="world-view plan-view">
      <button type="button" className="back-button" onClick={onBack}>
        ← Zurück
      </button>
      <header className="world-header plan-header">
        <span className="world-icon" aria-hidden>📜</span>
        <div>
          <h2>Dein 2027-Plan</h2>
          <p className="world-subtitle">Alles, was du in Dreams & 2027 Planning vorbereitet hast – an einem Ort. 🌟</p>
        </div>
      </header>
      {isEmpty && (
        <p className="planned-note">
          Dein Plan füllt sich, sobald du in <strong>Dreams & 2027 Planning</strong> deine Vision, Ziele und Pläne einträgst. ✍️💛
          Die Felder speichern automatisch auf diesem Gerät.
        </p>
      )}
      {vision && (
        <section className="plan-section">
          <h3>🌠 Meine Lebensvision</h3>
          <p className="plan-text">{vision}</p>
        </section>
      )}
      {word && (
        <section className="plan-section plan-word">
          <h3>✨ Mein Wort des Jahres</h3>
          <p className="plan-word-text">{word}</p>
        </section>
      )}
      {board && (
        <section className="plan-section">
          <h3>📌 Mein Vision Board</h3>
          <p className="plan-text">{board}</p>
        </section>
      )}
      {goals.length > 0 && (
        <section className="plan-section">
          <h3>🎯 Meine 7 Lebensbereiche</h3>
          <ul className="plan-goals">
            {goals.map((goal) => (
              <li key={goal.id}>
                <strong>
                  {goal.emoji} {goal.label}
                </strong>
                <span className="plan-text">{goal.value}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {projects && (
        <section className="plan-section">
          <h3>🗺️ Meine Jahresprojekte & Bucket List</h3>
          <p className="plan-text">{projects}</p>
        </section>
      )}
      {january && (
        <section className="plan-section">
          <h3>🌱 Mein Januar</h3>
          <p className="plan-text">{january}</p>
        </section>
      )}
      {steps && (
        <section className="plan-section">
          <h3>🐾 Meine ersten Schritte</h3>
          <p className="plan-text">{steps}</p>
        </section>
      )}
      <p className="save-hint">
        Stand: {new Date(`${todayKey()}T12:00:00`).toLocaleDateString('de-DE')} – dein Plan gehört dir und darf sich
        jederzeit verändern. 🌷
      </p>
    </div>
  )
}
