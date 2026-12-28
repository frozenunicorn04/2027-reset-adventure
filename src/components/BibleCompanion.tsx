import { BIBLE_PLAN, BIBLE_PLAN_DAYS } from '../data/biblePlan'
import { useGame } from '../state/GameContext'

export function BibleCompanion() {
  const { state, setBibleDay } = useGame()
  const day = Math.min(BIBLE_PLAN_DAYS, Math.max(1, state.bibleDay))
  const section = BIBLE_PLAN[day - 1]

  return (
    <section className="bible-companion" aria-label="Bibel-Begleiter ohne Punkte">
      <h3>📖 Bibel-Begleiter</h3>
      <p className="bible-companion-sub">
        Dein Jahresplan als Einladung – <strong>ohne XP, ohne Streaks, ohne Rückstand.</strong> Du bestimmst das Tempo.
      </p>
      <div className="bible-day">
        <button type="button" onClick={() => setBibleDay(day - 1)} disabled={day <= 1} aria-label="Vorheriger Tag">
          ←
        </button>
        <div className="bible-day-current">
          <strong>Tag {day} von {BIBLE_PLAN_DAYS}</strong>
          <span>{section}</span>
        </div>
        <button type="button" onClick={() => setBibleDay(day + 1)} disabled={day >= BIBLE_PLAN_DAYS} aria-label="Nächster Tag">
          →
        </button>
      </div>
      <label className="field-label bible-jump">
        <span>Wo bist du gerade? (Tag selbst eintragen)</span>
        <input
          type="number"
          min={1}
          max={BIBLE_PLAN_DAYS}
          value={day}
          onChange={(event) => setBibleDay(Number(event.target.value))}
        />
      </label>
      <p className="save-hint">
        Verpasste Tage werden nicht nachgeholt. Wenn du paust, liest du einfach bei dem Tag weiter, an dem du bist. 🕊️
      </p>
    </section>
  )
}
