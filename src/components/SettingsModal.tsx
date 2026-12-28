import { REMINDERS } from '../data/reminders'
import { useGame } from '../state/GameContext'
import { todayKey } from '../state/logic'
import type { FontChoice } from '../types'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
}

const FONT_OPTIONS: { id: FontChoice; label: string; sample: string }[] = [
  { id: 'handwritten', label: '✍️ Handschriftlich', sample: 'Wie ein liebevolles Journal' },
  { id: 'round', label: '🌷 Rund & freundlich', sample: 'Weich und gut lesbar' },
  { id: 'classic', label: '📜 Klassisch (Georgia)', sample: 'Etwas vintage' },
]

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { state, setFont, setReminderTime, setReminderEnabled, setTimerSettings } = useGame()
  if (!open) return null
  const log = state.timerLog[todayKey()]

  return (
    <div className="chest-backdrop" onClick={onClose}>
      <div
        className="chest-modal settings-modal"
        role="dialog"
        aria-label="Einstellungen"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sidekick-panel-header">
          <strong>⚙️ Einstellungen</strong>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Einstellungen schließen">
            ✕
          </button>
        </div>

        <section className="settings-section">
          <h3>✍️ Schriftart</h3>
          <div className="font-options">
            {FONT_OPTIONS.map((option) => (
              <label key={option.id} className={`font-option font-sample-${option.id}`}>
                <input
                  type="radio"
                  name="font"
                  checked={state.font === option.id}
                  onChange={() => setFont(option.id)}
                />
                <span>
                  <strong>{option.label}</strong>
                  <small>{option.sample}</small>
                </span>
              </label>
            ))}
          </div>
        </section>

        <section className="settings-section">
          <h3>⏱️ Pomodoro-Timer</h3>
          <label className="step-label">
            <input
              type="checkbox"
              checked={state.timerSettings.visible}
              onChange={(event) => setTimerSettings({ visible: event.target.checked })}
            />
            <span>Timer-Widget anzeigen ⏱️</span>
          </label>
          <div className="timer-settings-row">
            <label>
              Fokus (Min)
              <input
                type="number"
                min={5}
                max={120}
                value={state.timerSettings.focusMin}
                onChange={(event) => setTimerSettings({ focusMin: Number(event.target.value) })}
              />
            </label>
            <label>
              Pause (Min)
              <input
                type="number"
                min={1}
                max={60}
                value={state.timerSettings.breakMin}
                onChange={(event) => setTimerSettings({ breakMin: Number(event.target.value) })}
              />
            </label>
          </div>
          <p className="save-hint">
            Heute dokumentiert: 🎯 {log?.focusMin ?? 0} Min Fokus · ⏸️ {log?.breakMin ?? 0} Min Pausen · 🔁{' '}
            {log?.sessions ?? 0} Sessions. Pausen sind dabei immer ausdrücklich erwünscht. 💛
          </p>
        </section>

        <section className="settings-section">
          <h3>📲 Als App installieren</h3>
          <p className="save-hint">
            <strong>iPhone/iPad:</strong> Seite in Safari öffnen → Teilen → „Zum Home-Bildschirm“ – dann hast du
            das Mallow-Icon als App. 🐇
          </p>
          <p className="save-hint">
            <strong>Mac:</strong> In Chrome oder Edge oben rechts „App installieren“ bzw. „Zum Dock hinzufügen“.
            Nach dem ersten Laden funktioniert die App auch offline. Deine Daten bleiben auf dem jeweiligen Gerät –
            mit 💾 Export und 📂 Import wechselst du zwischen den Geräten.
          </p>
        </section>

        <section className="settings-section">
          <h3>⏰ Erinnerungen</h3>
          <p className="save-hint">
            Pop-ups erscheinen nur, solange die App im Browser geöffnet ist. Jede Erinnerung einzeln an/aus –
            und nie zweites Mahnen. 💛
          </p>
          <div className="reminder-list">
            {REMINDERS.map((reminder) => (
              <div key={reminder.id} className="reminder-row">
                <input
                  type="checkbox"
                  checked={state.reminderEnabled[reminder.id] !== false}
                  onChange={(event) => setReminderEnabled(reminder.id, event.target.checked)}
                  aria-label={`${reminder.title} aktivieren`}
                />
                <span className="reminder-row-title">
                  {reminder.emoji} {reminder.title}
                </span>
                <input
                  type="time"
                  value={state.reminderTimes[reminder.id] ?? reminder.defaultTime}
                  onChange={(event) => setReminderTime(reminder.id, event.target.value)}
                  aria-label={`${reminder.title} Uhrzeit`}
                />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
