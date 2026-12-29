import { useState } from 'react'
import type { GameState, Quest, World } from '../types'
import { QUEST_TYPE_LABELS } from '../types'
import { isQuestComplete, nextAction, questTitle, worldProgress } from '../state/logic'
import { useGame } from '../state/GameContext'
import { BibleCompanion } from './BibleCompanion'

interface WorldViewProps {
  world: World
  worlds: World[]
  state: GameState
  onBack: () => void
  onRequestStepToggle: (stepId: string, checking: boolean) => void
}

function QuestCard({
  quest,
  state,
  lowEnergy,
  onRequestStepToggle,
}: {
  quest: Quest
  state: GameState
  lowEnergy: boolean
  onRequestStepToggle: (stepId: string, checking: boolean) => void
}) {
  const { setAnswer, setCustomTitle } = useGame()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const complete = isQuestComplete(quest, state)
  const title = questTitle(quest, state)
  const nextStep = quest.steps.find((step) => !state.stepsDone[step.id])
  const visibleSteps = lowEnergy && !complete && nextStep ? [nextStep] : quest.steps

  return (
    <section className={`quest-card quest-${quest.type} ${complete ? 'quest-complete' : ''}`}>
      <header className="quest-header">
        <div>
          <span className="quest-type">{QUEST_TYPE_LABELS[quest.type]}</span>
          {quest.phase && <span className="quest-phase">{quest.phase}</span>}
          <h3>
            {complete && <span aria-label="abgeschlossen">✅ </span>}
            {title}
            <button
              type="button"
              className="icon-button title-edit-button"
              aria-label={`${title} umbenennen`}
              onClick={() => {
                setDraft(title)
                setEditing(true)
              }}
            >
              ✏️
            </button>
          </h3>
        </div>
        <span className="quest-xp">{quest.xp > 0 ? `${quest.xp} XP` : 'ohne XP 🕊️'}</span>
      </header>
      {editing && (
        <div className="title-edit">
          <input
            type="text"
            value={draft}
            aria-label="Neuer Quest-Titel"
            onChange={(event) => setDraft(event.target.value)}
          />
          <button
            type="button"
            onClick={() => {
              if (draft.trim()) setCustomTitle(quest.id, draft.trim())
              setEditing(false)
            }}
          >
            Speichern 💾
          </button>
          <button type="button" onClick={() => setEditing(false)}>
            Abbrechen
          </button>
        </div>
      )}
      <p className="quest-description">{quest.description}</p>
      <p className="quest-purpose">
        <em>Wozu:</em> {quest.purpose}
      </p>
      <ul className="quest-steps">
        {visibleSteps.map((step) => (
          <li key={step.id}>
            <label className="step-label">
              <input
                type="checkbox"
                checked={state.stepsDone[step.id] === true}
                onChange={() => onRequestStepToggle(step.id, state.stepsDone[step.id] !== true)}
              />
              <span className={state.stepsDone[step.id] ? 'step-done' : undefined}>{step.title}</span>
            </label>
          </li>
        ))}
      </ul>
      {lowEnergy && !complete && quest.steps.length > 1 && (
        <p className="low-energy-note">Low-Energy-Modus: Nur der nächste Schritt ist sichtbar. {quest.steps.length - 1} weitere Schritte warten in Ruhe.</p>
      )}
      {!lowEnergy && quest.fields && quest.fields.length > 0 && (
        <div className="quest-fields">
          {quest.fields.map((field) => (
            <label key={field.id} className="field-label">
              <span>{field.label}</span>
              {field.hint && <small>{field.hint}</small>}
              <textarea
                value={state.answers[field.id] ?? ''}
                onChange={(event) => setAnswer(field.id, event.target.value)}
                rows={3}
              />
            </label>
          ))}
          <p className="save-hint">Deine Antworten werden automatisch auf diesem Gerät gespeichert.</p>
        </div>
      )}
      {complete && <p className="quest-done-note">Geschafft! Diese Quest ist abgeschlossen – du kannst Häkchen jederzeit wieder öffnen.</p>}
    </section>
  )
}

export function WorldView({ world, worlds, state, onBack, onRequestStepToggle }: WorldViewProps) {
  const progress = worldProgress(world, state)
  const action = nextAction(worlds, state)
  const lowEnergy = state.lowEnergy

  return (
    <div className="world-view">
      <button type="button" className="back-button" onClick={onBack}>
        ← Zurück zur Spielkarte
      </button>
      <header className="world-header" style={{ borderColor: world.color }}>
        <span className="world-icon" aria-hidden>{world.icon}</span>
        <div>
          <p className="world-kicker">Welt {world.number} von {worlds.length}</p>
          <h2>{world.title}</h2>
          <p className="world-subtitle">{world.subtitle}</p>
        </div>
      </header>
      <p className="world-goal">
        <strong>Ziel dieser Welt:</strong> {world.goal}
      </p>
      <p className="world-intro">{world.intro}</p>
      {world.id === 'faith-spiritual-life' && <BibleCompanion />}

      {world.planned ? (
        <section className="planned-note">
          <h3>🗺️ Diese Questline planen wir gemeinsam</h3>
          <p>
            Nach dem Prinzip <strong>Discover before you build</strong> erkunden wir erst die Möglichkeiten und
            entscheiden dann zusammen, was wirklich in dein Leben passt. Vorgesehen sind unter anderem:
          </p>
          <ul>
            {world.previewGoals?.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
          <p className="save-hint">
            Diese Welt zählt noch nicht zum Gesamtfortschritt, solange ihre Questline nicht gemeinsam festgelegt ist.
          </p>
        </section>
      ) : (
        <>
          <div className="world-progress">
            <div className="progress-track" aria-hidden>
              <div
                className="progress-fill"
                style={{ width: `${progress.total === 0 ? 0 : (progress.done / progress.total) * 100}%`, background: world.color }}
              />
            </div>
            <span>
              {progress.done}/{progress.total} Hauptmissionen
              {progress.done === progress.total && progress.total > 0 ? ' – Welt abgeschlossen! ⭐' : ''}
            </span>
          </div>
          {action && action.world.id === world.id && (
            <p className="next-action-banner">
              🐾 <strong>Dein nächster Schritt:</strong> {action.stepTitle}{' '}
              <em>({questTitle(action.quest, state)})</em>
            </p>
          )}
          <div className="quest-list">
            {world.quests.map((quest) => (
              <QuestCard
                key={quest.id}
                quest={quest}
                state={state}
                lowEnergy={lowEnergy}
                onRequestStepToggle={onRequestStepToggle}
              />
            ))}
          </div>
          <p className="save-hint">
            Bonus-Quests sind freiwillig und zählen nicht zum Welt-Abschluss. Hauptmissionen schon.
          </p>
        </>
      )}
    </div>
  )
}
