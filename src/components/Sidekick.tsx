import { useState } from 'react'
import type { GameState, World } from '../types'
import {
  levelForXp,
  nextAction,
  overallProgress,
  questTitle,
  totalXp,
  worldProgress,
} from '../state/logic'

export type SidekickMood = 'greeting' | 'happy' | 'thinking' | 'encouraging' | 'celebrating' | 'calm' | 'sleeping'

const MOOD_LABEL: Record<SidekickMood, string> = {
  greeting: 'begrüßend',
  happy: 'fröhlich',
  thinking: 'nachdenklich',
  encouraging: 'ermutigend',
  celebrating: 'feiernd',
  calm: 'ruhig',
  sleeping: 'pausierend',
}

function Bunny({ mood }: { mood: SidekickMood }) {
  const sleeping = mood === 'sleeping'
  const celebrating = mood === 'celebrating'
  return (
    <svg viewBox="0 0 120 120" className={`bunny bunny-${mood}`} role="img" aria-label={`Sidekick Mallow, ${MOOD_LABEL[mood]}`}>
      <ellipse cx="60" cy="112" rx="30" ry="5" fill="#e7d7c8" />
      <g className={celebrating ? 'bunny-hop' : undefined}>
        <ellipse cx="42" cy="34" rx="9" ry="26" fill="#fdf6ee" stroke="#d9c4b0" strokeWidth="2" transform="rotate(-12 42 34)" />
        <ellipse cx="78" cy="34" rx="9" ry="26" fill="#fdf6ee" stroke="#d9c4b0" strokeWidth="2" transform="rotate(12 78 34)" />
        <ellipse cx="42" cy="36" rx="4" ry="18" fill="#f3d9dd" transform="rotate(-12 42 36)" />
        <ellipse cx="78" cy="36" rx="4" ry="18" fill="#f3d9dd" transform="rotate(12 78 36)" />
        <circle cx="60" cy="82" r="30" fill="#fdf6ee" stroke="#d9c4b0" strokeWidth="2" />
        <g transform="translate(60 56)">
          <path d="M0 0 L-14 -8 L-14 8 Z" fill="#e8b4bc" stroke="#cf9aa4" strokeWidth="1.5" />
          <path d="M0 0 L14 -8 L14 8 Z" fill="#e8b4bc" stroke="#cf9aa4" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="5" fill="#df9fa9" stroke="#cf9aa4" strokeWidth="1.5" />
        </g>
        {sleeping ? (
          <g stroke="#6b4f3f" strokeWidth="2.5" strokeLinecap="round" fill="none">
            <path d="M46 78 q4 4 8 0" />
            <path d="M66 78 q4 4 8 0" />
          </g>
        ) : (
          <g fill="#6b4f3f">
            <circle cx="50" cy="78" r="3.2" />
            <circle cx="70" cy="78" r="3.2" />
            <circle cx="51.2" cy="76.8" r="1" fill="#fff" />
            <circle cx="71.2" cy="76.8" r="1" fill="#fff" />
          </g>
        )}
        <ellipse cx="40" cy="88" rx="5" ry="3" fill="#f3d9dd" opacity="0.9" />
        <ellipse cx="80" cy="88" rx="5" ry="3" fill="#f3d9dd" opacity="0.9" />
        {celebrating ? (
          <path d="M52 90 q8 8 16 0" stroke="#6b4f3f" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        ) : mood === 'encouraging' || mood === 'happy' || mood === 'greeting' ? (
          <path d="M54 90 q6 5 12 0" stroke="#6b4f3f" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M55 91 q5 3 10 0" stroke="#6b4f3f" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        )}
        <ellipse cx="60" cy="86" rx="3" ry="2.2" fill="#df9fa9" />
      </g>
      {celebrating && (
        <g fill="#c9a45c">
          <path d="M18 30 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" />
          <path d="M102 24 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 z" />
          <circle cx="24" cy="60" r="2.4" />
          <circle cx="98" cy="52" r="2.4" />
        </g>
      )}
      {sleeping && (
        <text x="88" y="30" fontSize="14" fill="#6b4f3f" fontStyle="italic">z Z</text>
      )}
    </svg>
  )
}

interface SidekickProps {
  mood: SidekickMood
  worlds: World[]
  state: GameState
}

interface ChatMessage {
  from: 'mallow' | 'user'
  text: string
}

export function Sidekick({ mood, worlds, state }: SidekickProps) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      from: 'mallow',
      text: 'Hi, ich bin Mallow, dein Wegbegleiter! 🐇 Klick mich jederzeit an – ich helfe dir, den nächsten kleinen Schritt zu finden.',
    },
  ])

  const xp = totalXp(worlds, state)
  const progress = overallProgress(worlds, state)
  const action = nextAction(worlds, state)

  const ask = (question: string, answer: string) => {
    setMessages((prev) => [...prev, { from: 'user', text: question }, { from: 'mallow', text: answer }])
  }

  const handleAction = (key: string) => {
    switch (key) {
      case 'next':
        ask(
          'Was ist meine nächste Aufgabe?',
          action
            ? `Dein nächster kleiner Schritt in „${action.world.title}“ → „${questTitle(action.quest, state)}“: ${action.stepTitle}. Nur dieser eine Schritt – der Rest darf warten.`
            : 'Alle bisher definierten Hauptmissionen sind geschafft. Wow! Wir schauen gemeinsam, was als Nächstes dran ist.',
        )
        break
      case 'overwhelmed':
        ask(
          'Ich fühle mich überfordert.',
          action
            ? `Das ist okay. Wir machen es ganz klein: Öffne „${action.quest.title}“ und lies nur den ersten offenen Schritt. Wenn du magst, schalte oben den Low-Energy-Modus ein – dann siehst du nur das Allernötigste.`
            : 'Atme kurz durch. Du musst gerade nichts leisten. Eine Pause ist immer erlaubt.',
        )
        break
      case 'pause':
        ask('Ich brauche eine Pause.', 'Zeit für eine kleine Pause. Dein Fortschritt läuft nicht weg – er ist gespeichert und wartet auf dich. 💛')
        break
      case 'progress':
        ask(
          'Wie weit bin ich gekommen?',
          `Du hast ${progress.done} von ${progress.total} Hauptmissionen geschafft (${progress.percent} %), ${xp} XP gesammelt und bist Level ${levelForXp(xp)}. Jede Welt zählt für sich: ${worlds
            .filter((w) => !w.planned)
            .map((w) => {
              const p = worldProgress(w, state)
              return `${w.title} ${p.done}/${p.total}`
            })
            .join(', ')}.`,
        )
        break
      case 'goal':
        ask('Erinnere mich an mein Ziel.', 'Unser Ziel heißt READY FOR 2027! 🌟 Nicht ein perfektes Leben – sondern ein bewusst abgeschlossenes 2026 und ein realistischer, liebevoller Start in 2027. Wir gehen Schritt für Schritt.')
        break
    }
  }

  return (
    <div className="sidekick">
      {open && (
        <div className="sidekick-panel" role="dialog" aria-label="Gespräch mit Mallow">
          <div className="sidekick-panel-header">
            <strong>Mallow</strong>
            <button type="button" className="icon-button" onClick={() => setOpen(false)} aria-label="Gespräch schließen">
              ✕
            </button>
          </div>
          <div className="sidekick-messages">
            {messages.map((message, index) => (
              <p key={index} className={`chat-bubble chat-${message.from}`}>
                {message.text}
              </p>
            ))}
          </div>
          <div className="sidekick-actions">
            <button type="button" onClick={() => handleAction('next')}>Was ist meine nächste Aufgabe?</button>
            <button type="button" onClick={() => handleAction('overwhelmed')}>Ich fühle mich überfordert</button>
            <button type="button" onClick={() => handleAction('pause')}>Ich brauche eine Pause</button>
            <button type="button" onClick={() => handleAction('progress')}>Wie weit bin ich gekommen?</button>
            <button type="button" onClick={() => handleAction('goal')}>Erinnere mich an mein Ziel</button>
          </div>
        </div>
      )}
      <button
        type="button"
        className="sidekick-button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Sidekick Mallow öffnen"
        aria-expanded={open}
      >
        <Bunny mood={mood} />
        <span className="sidekick-name">Mallow</span>
      </button>
    </div>
  )
}
