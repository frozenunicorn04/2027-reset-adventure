import { useEffect, useState } from 'react'
import { isPersonalReminderDue, REMINDERS, type ReminderDef } from '../data/reminders'
import { DAILY_CARE_GROUPS } from '../data/worlds'
import { useGame } from '../state/GameContext'
import { todayKey } from '../state/logic'

const FIRED_KEY = 'reset-adventure-2027:fired:v1'
const SNOOZE_KEY = 'reset-adventure-2027:snooze:v1'
const TEST_MODE = import.meta.env.MODE === 'test'

function loadMap(key: string): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, string>
  } catch {
    return {}
  }
}

function saveMap(key: string, value: Record<string, string>) {
  localStorage.setItem(key, JSON.stringify(value))
}

function nowTime(): string {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

function plusTen(time: string): string {
  const [hours, minutes] = time.split(':').map(Number)
  const total = (hours * 60 + minutes + 10) % (24 * 60)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

const ALL_CARE_ITEMS = DAILY_CARE_GROUPS.flatMap((group) => group.items)

interface ActiveReminder extends ReminderDef {
  personalItemId?: string
}

interface ReminderCenterProps {
  onOpenDailyCare: () => void
}

export function ReminderCenter({ onOpenDailyCare }: ReminderCenterProps) {
  const { state, toggleDailyCare, setAnswer, togglePersonalItem } = useGame()
  const today = todayKey()
  const [current, setCurrent] = useState<ActiveReminder | null>(null)
  const [welcomeOpen, setWelcomeOpen] = useState(() => !state.answers[`welcomed-${todayKey()}`])
  const [intention, setIntention] = useState('')
  const [priority, setPriority] = useState('')
  const day = state.dailyCare[today] ?? {}

  useEffect(() => {
    if (TEST_MODE) return
    const check = () => {
      if (current || welcomeOpen) return
      const now = nowTime()
      const fired = loadMap(FIRED_KEY)
      const snoozed = loadMap(SNOOZE_KEY)
      for (const reminder of REMINDERS) {
        if (state.reminderEnabled[reminder.id] === false) continue
        const time = state.reminderTimes[reminder.id] ?? reminder.defaultTime
        const key = `${today}:${reminder.id}`
        const alreadyFired = fired[key] === now
        const snoozeDue = snoozed[key] === now
        const timeDue = now === time && fired[key] !== time
        if ((timeDue && !alreadyFired) || snoozeDue) {
          fired[key] = now
          saveMap(FIRED_KEY, fired)
          if (snoozeDue) {
            delete snoozed[key]
            saveMap(SNOOZE_KEY, snoozed)
          }
          setCurrent(reminder)
          return
        }
      }
      for (const item of state.personalItems) {
        if (item.date !== today || item.done || !item.remindAt) continue
        const key = `${today}:personal-${item.id}`
        const snoozeDue = snoozed[key] === now
        if (!isPersonalReminderDue(item, now, fired[key], snoozed[key])) continue
        fired[key] = now
        saveMap(FIRED_KEY, fired)
        if (snoozeDue) {
          delete snoozed[key]
          saveMap(SNOOZE_KEY, snoozed)
        }
        setCurrent({
          id: `personal-${item.id}`,
          personalItemId: item.id,
          emoji: item.kind === 'want' ? '🌷' : '⭐',
          title: item.kind === 'want' ? 'Ein Wunsch von dir für heute' : 'Ein To-do von dir für heute',
          message:
            item.kind === 'want'
              ? `Du hattest dir notiert: „${item.text}“. Wenn du magst, ist jetzt ein guter Moment dafür. Der Reset läuft nicht weg. 💛`
              : `Du hattest dir notiert: „${item.text}“. Ein kleiner Erinnerungstupser – ohne Druck und ohne XP. 💛`,
          defaultTime: item.remindAt,
        })
        return
      }
    }
    check()
    const interval = setInterval(check, 20000)
    return () => clearInterval(interval)
  }, [current, welcomeOpen, state.reminderEnabled, state.reminderTimes, state.personalItems, today])

  const snooze = () => {
    if (!current) return
    const snoozed = loadMap(SNOOZE_KEY)
    snoozed[`${today}:${current.id}`] = plusTen(nowTime())
    saveMap(SNOOZE_KEY, snoozed)
    setCurrent(null)
  }

  const saveWelcome = () => {
    setAnswer(`welcomed-${today}`, 'true')
    if (intention.trim()) setAnswer(`intention-${today}`, intention.trim())
    if (priority.trim()) setAnswer(`priority-${today}`, priority.trim())
    setWelcomeOpen(false)
  }

  return (
    <>
      {welcomeOpen && (
        <div className="chest-backdrop">
          <div className="chest-modal" role="dialog" aria-label="Tages-Intention">
            <div className="sidekick-panel-header">
              <strong>✨ Ein neuer Tag mit dir</strong>
              <button
                type="button"
                className="icon-button"
                aria-label="Begrüßung schließen"
                onClick={() => {
                  setAnswer(`welcomed-${today}`, 'true')
                  setWelcomeOpen(false)
                }}
              >
                ✕
              </button>
            </div>
            <p className="chest-message">
              Guten Tag, du Lieber! 💛🐇 Bevor wir irgendetwas starten: <strong>Was möchtest du heute gern
              machen?</strong> Ganz ohne Leistung – nur damit der Tag dir gehört.
            </p>
            <label className="field-label chest-reward">
              <span>Was möchtest du heute gern machen? 🌷</span>
              <input
                type="text"
                value={intention}
                placeholder="z. B. es mir gemütlich machen, ein bisschen basteln …"
                onChange={(event) => setIntention(event.target.value)}
              />
            </label>
            <label className="field-label chest-reward">
              <span>Und was ist heute dein wichtigster Punkt? ⭐</span>
              <input
                type="text"
                value={priority}
                placeholder="Nur einer – der Rest darf warten."
                onChange={(event) => setPriority(event.target.value)}
              />
            </label>
            <div className="reminder-buttons">
              <button type="button" onClick={saveWelcome}>Speichern & los geht’s ✨</button>
              <button
                type="button"
                onClick={() => {
                  setAnswer(`welcomed-${today}`, 'true')
                  setWelcomeOpen(false)
                }}
              >
                Vielleicht später 💛
              </button>
            </div>
          </div>
        </div>
      )}
      {current && !welcomeOpen && (
        <div className="chest-backdrop">
          <div className="chest-modal" role="dialog" aria-label={current.title}>
            <div className="sidekick-panel-header">
              <strong>
                {current.emoji} {current.title}
              </strong>
              <button type="button" className="icon-button" onClick={() => setCurrent(null)} aria-label="Erinnerung schließen">
                ✕
              </button>
            </div>
            <p className="chest-message">{current.message}</p>
            {current.checklist && (
              <ul className="quest-steps reminder-checklist">
                {current.checklist.map((itemId) => {
                  const item = ALL_CARE_ITEMS.find((entry) => entry.id === itemId)
                  if (!item) return null
                  return (
                    <li key={itemId}>
                      <label className="step-label">
                        <input
                          type="checkbox"
                          checked={day[itemId] === true}
                          onChange={() => toggleDailyCare(itemId)}
                        />
                        <span className={day[itemId] ? 'step-done' : undefined}>{item.label}</span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            )}
            <div className="reminder-buttons">
              {current.personalItemId && (
                <button
                  type="button"
                  onClick={() => {
                    togglePersonalItem(current.personalItemId!)
                    setCurrent(null)
                  }}
                >
                  Erledigt ✓
                </button>
              )}
              {current.checklist?.includes('dc-drink') && (
                <button
                  type="button"
                  onClick={() => {
                    if (!day['dc-drink']) toggleDailyCare('dc-drink')
                    setCurrent(null)
                  }}
                >
                  Getrunken 💧
                </button>
              )}
              <button type="button" onClick={() => setCurrent(null)}>Verstanden 💛</button>
              <button type="button" onClick={snooze}>10 Min später ⏰</button>
              <button
                type="button"
                onClick={() => {
                  setCurrent(null)
                  onOpenDailyCare()
                }}
              >
                Zur Daily Care 🫖
              </button>
            </div>
            <p className="save-hint reminder-hint">
              Erinnerungen erscheinen nur, solange die App geöffnet ist. Du kannst sie verschieben oder in den
              Einstellungen ausschalten – ohne Verlust deines Fortschritts. 💛
            </p>
          </div>
        </div>
      )}
    </>
  )
}
