import { useRef } from 'react'
import type { GameState, World } from '../types'
import { levelForXp, overallProgress, parseState, todayKey, totalXp, xpForNextLevel } from '../state/logic'
import { formatGermanDate, resetDayLabel } from '../data/schedule'
import { useGame } from '../state/GameContext'

interface HeaderProps {
  worlds: World[]
  state: GameState
  onOpenDailyCare: () => void
  onOpenMap: () => void
  onOpenSettings: () => void
  onOpenSchedule: () => void
}

export function Header({ worlds, state, onOpenDailyCare, onOpenMap, onOpenSettings, onOpenSchedule }: HeaderProps) {
  const { setLowEnergy, importState, resetAll } = useGame()
  const fileRef = useRef<HTMLInputElement>(null)
  const xp = totalXp(worlds, state)
  const level = levelForXp(xp)
  const next = xpForNextLevel(xp)
  const progress = overallProgress(worlds, state)

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `reset-adventure-backup-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const importBackup = async (file: File) => {
    try {
      const text = await file.text()
      importState(parseState(text))
      alert('Backup erfolgreich geladen. 💛')
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Das Backup konnte nicht geladen werden.')
    }
  }

  return (
    <header className="app-header">
      <button type="button" className="brand" onClick={onOpenMap}>
        <span aria-hidden>🐇</span> The 2027 Reset Adventure
      </button>
      <div className="header-stats" aria-label="Dein Fortschritt">
        <span className="header-date">
          📅 {formatGermanDate(todayKey())} · {resetDayLabel(todayKey())}
        </span>
        <span title="Gesamtfortschritt">🗺️ {progress.percent} %</span>
        <span title={`${xp} XP gesamt`}>
          ⭐ Level {level} · {xp} XP
        </span>
        <span className="xp-track" title={`Noch ${next.needed - next.current} XP bis Level ${level + 1}`}>
          <span className="xp-fill" style={{ width: `${(next.current / next.needed) * 100}%` }} />
        </span>
      </div>
      <nav className="header-actions" aria-label="Aktionen">
        <button type="button" onClick={onOpenSchedule}>
          📅 Zeitplan
        </button>
        <button type="button" onClick={onOpenSettings}>
          ⏰ Erinnerungen
        </button>
        <button type="button" onClick={onOpenDailyCare}>
          🫖 Daily Care
        </button>
        <label className="low-energy-toggle" title="Zeigt nur den jeweils nächsten Schritt und blendet Reflexionsfelder aus">
          <input
            type="checkbox"
            checked={state.lowEnergy}
            onChange={(event) => setLowEnergy(event.target.checked)}
          />
          🌙 Low-Energy
        </label>
        <button type="button" onClick={exportBackup} title="Fortschritt als JSON-Datei sichern">
          💾 Export
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} title="Backup aus JSON-Datei laden">
          📂 Import
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          style={{ display: 'none' }}
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void importBackup(file)
            event.target.value = ''
          }}
        />
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Wirklich alles zurücksetzen? Fortschritt und Antworten auf diesem Gerät werden gelöscht. Ein vorheriger Export wird empfohlen.')) {
              resetAll()
            }
          }}
          title="Alle lokalen Daten zurücksetzen"
        >
          ↺ Reset
        </button>
      </nav>
    </header>
  )
}
