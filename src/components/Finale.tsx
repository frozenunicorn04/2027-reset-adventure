import type { GameState, World } from '../types'
import { isWorldComplete, levelForXp, overallProgress, totalXp } from '../state/logic'

interface FinaleProps {
  worlds: World[]
  state: GameState
  onBack: () => void
  onOpenPlan: () => void
}

export function Finale({ worlds, state, onBack, onOpenPlan }: FinaleProps) {
  const xp = totalXp(worlds, state)
  const progress = overallProgress(worlds, state)
  const completedWorlds = worlds.filter((world) => isWorldComplete(world, state))
  const isReal = progress.percent >= 100 && progress.total > 0
  const confetti = ['🎉', '⭐', '🌸', '✨', '💛', '🐇', '🌟', '🎀']

  return (
    <div className={`finale ${isReal ? 'finale-real' : ''}`}>
      {isReal && (
        <div className="confetti" aria-hidden>
          {Array.from({ length: 24 }, (_, index) => (
            <span key={index} style={{ left: `${(index * 41) % 100}%`, animationDelay: `${(index % 8) * 0.35}s` }}>
              {confetti[index % confetti.length]}
            </span>
          ))}
        </div>
      )}
      <button type="button" className="back-button" onClick={onBack}>
        ← Zurück zur Spielkarte
      </button>
      {!isReal && (
        <p className="planned-note">
          ✨ <strong>Vorschau:</strong> Diese Abschlusszeremonie erscheint in voller Form, wenn alle ausgewählten
          Hauptmissionen abgeschlossen sind. Aktueller Stand: {progress.percent} %. Geplant ist sie als echtes
          Finale – nicht nur als „100 %“-Meldung.
        </p>
      )}
      <div className="finale-card">
        <p className="finale-kicker">The 2027 Reset Adventure</p>
        <h1 className="finale-title">READY FOR 2027!</h1>
        <p className="finale-subtitle">
          {isReal
            ? 'Du hast es wirklich geschafft! 🎉 Alles ist vorbereitet – und du darfst jetzt ankommen, feiern und durchatmen. 💛'
            : 'Du hast den Weg gegangen. Schritt für Schritt. In deinem Tempo.'}
        </p>
        <div className="finale-badges" aria-label="Deine Welt-Abzeichen">
          {worlds.map((world) => {
            const complete = isWorldComplete(world, state)
            return (
              <div key={world.id} className={`finale-badge ${complete ? 'earned' : 'locked'}`} title={world.title}>
                <span aria-hidden>{world.icon}</span>
                <small>{complete ? world.title : '???'}</small>
                {complete && <span className="badge-star">⭐</span>}
              </div>
            )
          })}
        </div>
        <div className="finale-stats">
          <div>
            <strong>{progress.done}/{progress.total}</strong>
            <span>Hauptmissionen</span>
          </div>
          <div>
            <strong>{xp} XP</strong>
            <span>Level {levelForXp(xp)}</span>
          </div>
          <div>
            <strong>{completedWorlds.length}/{worlds.length}</strong>
            <span>Welten abgeschlossen</span>
          </div>
        </div>
        <blockquote className="finale-mallow">
          <p>
            „Schau mal, wie weit wir gekommen sind! 🐇 Du hast 2026 bewusst abgeschlossen, deine Welten der Reihe
            nach bereist und einen Plan für 2027 geschaffen, der zu deinem echten Leben passt. Ich bin stolz auf
            uns. Und jetzt: READY FOR 2027! 🌟“
          </p>
          <footer>— Mallow, dein Sidekick</footer>
        </blockquote>
        <button type="button" className="finale-plan-button" onClick={onOpenPlan}>
          📜 Meinen fertigen 2027-Plan öffnen
        </button>
        <p className="save-hint">
          {isReal
            ? 'Dein fertiger 2027-Plan wartet oben – öffne ihn und schau, was du alles vorbereitet hast. 🌟💛'
            : 'Der 2027-Plan entsteht in Dreams & 2027 Planning gemeinsam mit dir. Diese Vorschau zeigt schon, wie das Finale einmal aussehen soll – Abzeichen, XP, Rückblick und Mallow inklusive.'}
        </p>
      </div>
    </div>
  )
}
