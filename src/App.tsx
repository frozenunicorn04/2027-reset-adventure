import { useEffect, useMemo, useRef, useState } from 'react'
import { WORLDS } from './data/worlds'
import { GameProvider, useGame } from './state/GameContext'
import { completedQuests, isWorldComplete, nextAction, questTitle } from './state/logic'
import { Header } from './components/Header'
import { WorldMap } from './components/WorldMap'
import { WorldView } from './components/WorldView'
import { DailyCare } from './components/DailyCare'
import { Finale } from './components/Finale'
import { Sidekick, type SidekickMood } from './components/Sidekick'
import { ReminderCenter } from './components/ReminderCenter'
import { FocusTimer } from './components/FocusTimer'
import { SettingsModal } from './components/SettingsModal'
import { ScheduleView } from './components/ScheduleView'
import { PlanView } from './components/PlanView'
import { CareCheckModal } from './components/CareCheckModal'
import { ResetActivityMonitor } from './components/ResetActivityMonitor'

type View =
  | { name: 'map' }
  | { name: 'world'; worldId: string }
  | { name: 'daily' }
  | { name: 'finale' }
  | { name: 'plan' }
  | { name: 'schedule' }

type PendingResetAction = { type: 'world'; worldId: string } | { type: 'step'; stepId: string }

function greeting(): string {
  const hour = new Date().getHours()
  if (hour < 11) return 'Guten Morgen! Heute wartet ein kleiner Schritt auf uns. Wir müssen nicht alles auf einmal schaffen.'
  if (hour < 18) return 'Hallo! Schön, dass du da bist. Ein Schritt nach dem anderen – ganz ohne Eile.'
  return 'Guten Abend! Auch ein kleiner Schritt heute zählt. Dein Fortschritt läuft nicht weg.'
}

function Adventure() {
  const { state, toggleStep } = useGame()
  const [view, setView] = useState<View>({ name: 'map' })
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [pendingCareAction, setPendingCareAction] = useState<PendingResetAction | null>(null)
  const [careSnoozedUntil, setCareSnoozedUntil] = useState(0)
  const [mood, setMood] = useState<SidekickMood>('greeting')
  const [toast, setToast] = useState<string | null>(null)
  const [banner, setBanner] = useState(greeting)
  const prevCompleted = useRef(0)
  const prevWorlds = useRef<string[]>([])

  const completed = useMemo(() => completedQuests(WORLDS, state), [state])
  const action = nextAction(WORLDS, state)
  const completedWorldIds = WORLDS.filter((world) => isWorldComplete(world, state)).map((world) => world.id)
  const completedWorldsKey = completedWorldIds.join(',')

  useEffect(() => {
    if (completed.length > prevCompleted.current) {
      const latest = completed[completed.length - 1]
      setMood('celebrating')
      setToast(
        latest.xp > 0
          ? `Geschafft! „${questTitle(latest, state)}“ ist erledigt – +${latest.xp} XP. Ein weiterer Schritt auf unserem Weg! 🎉`
          : `Geschafft! „${questTitle(latest, state)}“ ist erledigt – ohne XP, aber mit ganz viel Herz. 🕊️💛`,
      )
      const timer = setTimeout(() => {
        setMood('happy')
        setToast(null)
      }, 5000)
      prevCompleted.current = completed.length
      return () => clearTimeout(timer)
    }
    prevCompleted.current = completed.length
  }, [completed, state])

  useEffect(() => {
    const ids = completedWorldsKey ? completedWorldsKey.split(',') : []
    const previous = prevWorlds.current
    const newly = ids.filter((id) => !previous.includes(id))
    prevWorlds.current = ids
    if (newly.length === 0) return
    const world = WORLDS.find((w) => w.id === newly[newly.length - 1])
    const next = world ? WORLDS.find((w) => w.number === world.number + 1) : undefined
    setToast(
      next
        ? `Welt abgeschlossen! 🔓 Sanft freigeschaltet: „${next.title}“ – du kannst aber jederzeit jede Welt öffnen. ⭐`
        : 'Eine ganze Welt abgeschlossen! Schau mal, wie weit wir schon gekommen sind. ⭐',
    )
    const timer = setTimeout(() => setToast(null), 6000)
    return () => clearTimeout(timer)
  }, [completedWorldsKey])

  const world = view.name === 'world' ? WORLDS.find((w) => w.id === view.worldId) : undefined
  const displayMood: SidekickMood = state.lowEnergy && mood !== 'celebrating' ? 'calm' : mood

  const performResetAction = (action: PendingResetAction) => {
    if (action.type === 'world') setView({ name: 'world', worldId: action.worldId })
    else toggleStep(action.stepId)
  }

  const requestWorldOpen = (worldId: string) => {
    const action: PendingResetAction = { type: 'world', worldId }
    if (state.careSettings.checkEnabled && Date.now() >= careSnoozedUntil) setPendingCareAction(action)
    else performResetAction(action)
  }

  const requestStepToggle = (stepId: string, checking: boolean) => {
    const action: PendingResetAction = { type: 'step', stepId }
    if (
      checking &&
      state.careSettings.checkEnabled &&
      state.careSettings.checkMode === 'step' &&
      Date.now() >= careSnoozedUntil
    ) {
      setPendingCareAction(action)
    } else {
      performResetAction(action)
    }
  }

  const continueAfterCare = () => {
    if (pendingCareAction) performResetAction(pendingCareAction)
    setPendingCareAction(null)
  }

  return (
    <div className={`app font-${state.font} ${state.lowEnergy ? 'low-energy' : ''}`}>
      <Header
        worlds={WORLDS}
        state={state}
        onOpenDailyCare={() => setView({ name: 'daily' })}
        onOpenMap={() => setView({ name: 'map' })}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenSchedule={() => setView({ name: 'schedule' })}
      />
      {banner && view.name === 'map' && (
        <p className="sidekick-banner">
          <span aria-hidden>🐇</span> {banner}
          <button type="button" className="icon-button" onClick={() => setBanner('')} aria-label="Begrüßung ausblenden">
            ✕
          </button>
        </p>
      )}
      <ResetActivityMonitor
        activeWorldId={view.name === 'world' ? view.worldId : null}
        onOpenDailyCare={() => setView({ name: 'daily' })}
        suspended={pendingCareAction !== null || settingsOpen}
      />
      <main>
        {view.name === 'map' && (
          <>
            {action && (
              <button
                type="button"
                className="next-action-banner as-button"
                onClick={() => requestWorldOpen(action.world.id)}
              >
                🐾 <strong>Weiter geht's:</strong> {action.stepTitle}{' '}
                <em>
                  ({action.world.title} → {questTitle(action.quest, state)})
                </em>
              </button>
            )}
            <WorldMap
              worlds={WORLDS}
              state={state}
              onSelectWorld={requestWorldOpen}
              onOpenFinale={() => setView({ name: 'finale' })}
            />
          </>
        )}
        {view.name === 'world' && world && (
          <WorldView
            world={world}
            worlds={WORLDS}
            state={state}
            onBack={() => setView({ name: 'map' })}
            onRequestStepToggle={requestStepToggle}
          />
        )}
        {view.name === 'daily' && <DailyCare onBack={() => setView({ name: 'map' })} />}
        {view.name === 'schedule' && (
          <ScheduleView
            onBack={() => setView({ name: 'map' })}
            onOpenWorld={requestWorldOpen}
          />
        )}
        {view.name === 'finale' && (
          <Finale
            worlds={WORLDS}
            state={state}
            onBack={() => setView({ name: 'map' })}
            onOpenPlan={() => setView({ name: 'plan' })}
          />
        )}
        {view.name === 'plan' && <PlanView onBack={() => setView({ name: 'finale' })} />}
      </main>
      <Sidekick mood={displayMood} worlds={WORLDS} state={state} />
      <ReminderCenter onOpenDailyCare={() => setView({ name: 'daily' })} />
      {pendingCareAction && (
        <CareCheckModal
          onContinue={continueAfterCare}
          onCancel={() => setPendingCareAction(null)}
          onSnooze={() => {
            setCareSnoozedUntil(Date.now() + 30 * 60 * 1000)
            continueAfterCare()
          }}
          onOpenDailyCare={() => {
            setPendingCareAction(null)
            setView({ name: 'daily' })
          }}
        />
      )}
      <FocusTimer />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      <footer className="app-footer">
        <p>
          Dein Fortschritt wird nur lokal auf diesem Gerät gespeichert (localStorage) – mit Export & Import als
          Backup. Keine Konten, keine Cloud, keine Streaks. Pausen sind jederzeit erlaubt. 💛
        </p>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <GameProvider>
      <Adventure />
    </GameProvider>
  )
}
