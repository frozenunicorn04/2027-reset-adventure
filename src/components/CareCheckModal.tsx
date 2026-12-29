import { useState } from 'react'
import { CareChecklist } from './CareChecklist'

interface CareCheckModalProps {
  onContinue: () => void
  onCancel: () => void
  onSnooze: () => void
  onOpenDailyCare: () => void
}

export function CareCheckModal({ onContinue, onCancel, onSnooze, onOpenDailyCare }: CareCheckModalProps) {
  const [now] = useState(() => new Date())
  const hour = now.getHours()
  const evening = hour >= 18
  const itemIds = evening
    ? ['ec-teeth', 'ec-face', 'ec-dinner', 'ec-rest']
    : ['mc-teeth', 'mc-shower', 'mc-care', 'mc-rise', 'dc-drink']
  const time = now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })

  return (
    <div className="chest-backdrop care-check-backdrop">
      <div className="chest-modal care-check-modal" role="dialog" aria-label="Care-Check-in" aria-modal="true">
        <div className="sidekick-panel-header">
          <strong>{evening ? '🌙 Dein liebevoller Abend-Check' : '🐇 Bevor du weiter machst …'}</strong>
          <button type="button" className="icon-button" onClick={onCancel} aria-label="Care-Check-in schließen">
            ✕
          </button>
        </div>
        <p className="chest-message">
          Es ist <strong>{time} Uhr</strong>. Schau kurz bei dir selbst nach, bevor der nächste Reset-Schritt
          beginnt. Such dir nur aus, was gerade dran ist – <strong>du musst nichts davon abhaken, um weiterzukönnen.</strong>
        </p>
        <CareChecklist itemIds={itemIds} limit={5} />
        <div className="reminder-buttons care-check-buttons">
          <button type="button" onClick={onOpenDailyCare}>Erst zur Daily Care 🫖</button>
          <button type="button" onClick={onContinue}>Schon nachgeschaut – weiter 💛</button>
          <button type="button" onClick={onSnooze}>Weiter & 30 Min keine Check-ins ⏰</button>
        </div>
        <p className="save-hint reminder-hint">
          Das ist eine Einladung, keine Bedingung. Care gibt keine XP und kostet dich keinen Fortschritt.
        </p>
      </div>
    </div>
  )
}
