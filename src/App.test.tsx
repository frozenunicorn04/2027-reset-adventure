import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from './App'
import { STORAGE_KEY, createInitialState, todayKey } from './state/logic'
import { WORLDS } from './data/worlds'
import { isRequiredQuest } from './types'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

beforeAll(() => {
  const proto = (window.SVGElement ?? window.Element).prototype as unknown as Record<string, unknown>
  proto.getTotalLength = () => 1000
  proto.getPointAtLength = (length: number) => ({ x: length, y: 100 })
})

beforeEach(() => {
  localStorage.clear()
  const state = createInitialState()
  state.careSettings.checkEnabled = false
  state.careSettings.breakEnabled = false
  state.answers[`welcomed-${todayKey()}`] = 'true'
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
})

describe('App Smoke-Tests', () => {
  it('rendert Spielkarte, Header und Sidekick ohne Fehler', () => {
    render(<App />)
    expect(screen.getAllByText(/The 2027 Reset Adventure/).length).toBeGreaterThan(0)
    expect(screen.getByText(/START · 28\.12\.2026/)).toBeTruthy()
    expect(screen.getByLabelText(/Sidekick Mallow öffnen/)).toBeTruthy()
    expect(screen.getByText(/Finale-Vorschau/)).toBeTruthy()
  })

  it('öffnet eine Welt über die Karte und zeigt ihre Quests', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Welt 1: Closing Chapters' }))
    expect(screen.getByText('Memory Lane')).toBeTruthy()
    expect(screen.getByText('Year in Review')).toBeTruthy()
    expect(screen.getByText(/Dein nächster Schritt/)).toBeTruthy()
  })

  it('speichert abgehakte Schritte dauerhaft und berechnet den Quest-Fortschritt automatisch', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Welt 1: Closing Chapters' }))
    for (const label of [/Ordner „2026 – Memory Lane“ anlegen/, /Fotos & Videos der 12 Monate/, /Besondere Menschen und Begegnungen notieren/, /Eine Jahresrückblick-Seite erstellen/]) {
      fireEvent.click(screen.getByLabelText(label))
    }
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(stored.stepsDone['ml-1']).toBe(true)
    expect(stored.stepsDone['ml-4']).toBe(true)
    expect(screen.getByText(/1\/7 Hauptmissionen/)).toBeTruthy()
    expect(screen.getAllByText(/Geschafft! „Memory Lane“/).length).toBeGreaterThan(0)
  })

  it('speichert Reflexionsantworten automatisch', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Welt 1: Closing Chapters' }))
    const textarea = screen.getByLabelText(/Mein schönster Moment 2026/)
    fireEvent.change(textarea, { target: { value: 'Ein wunderbarer Tag am See.' } })
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(stored.answers['ml-moment']).toBe('Ein wunderbarer Tag am See.')
  })

  it('zeigt Daily Care getrennt und ohne XP-Vermischung', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Daily Care/ }))
    expect(screen.getByText(/Daily Care ist kein Punktesystem/)).toBeTruthy()
    fireEvent.click(screen.getAllByLabelText(/Zähne putzen/)[0])
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    const day = Object.values(stored.dailyCare)[0] as Record<string, boolean>
    expect(Object.values(day).some(Boolean)).toBe(true)
    expect(stored.stepsDone).toEqual({})
  })

  it('öffnet das Sidekick-Gespräch mit kontextbezogener Antwort', () => {
    render(<App />)
    fireEvent.click(screen.getByLabelText(/Sidekick Mallow öffnen/))
    fireEvent.click(screen.getByRole('button', { name: 'Was ist meine nächste Aufgabe?' }))
    expect(screen.getAllByText(/Dein nächster kleiner Schritt/).length).toBeGreaterThan(0)
  })

  it('zeigt im Low-Energy-Modus nur den nächsten Schritt', () => {
    render(<App />)
    fireEvent.click(screen.getByLabelText(/Low-Energy/))
    fireEvent.click(screen.getByRole('button', { name: 'Welt 1: Closing Chapters' }))
    expect(screen.getAllByText(/Low-Energy-Modus: Nur der nächste Schritt/).length).toBeGreaterThan(0)
    expect(screen.queryByLabelText(/Mein schönster Moment 2026/)).toBeNull()
  })

  it('zeigt die Finale-Vorschau mit Abzeichen', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Finale-Vorschau/ }))
    expect(screen.getByText('READY FOR 2027!')).toBeTruthy()
    expect(screen.getByText(/Diese Abschlusszeremonie erscheint/)).toBeTruthy()
  })

  it('zeigt den punktfreien Bibel-Begleiter in der Faith-Welt', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Welt 3: Faith & Spiritual Life' }))
    expect(screen.getAllByText(/Bibel-Begleiter/).length).toBeGreaterThan(0)
    expect(screen.getByText(/Tag 1 von 365/)).toBeTruthy()
    expect(screen.getAllByText(/1\. Mose/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/ohne XP/).length).toBeGreaterThan(0)
  })

  it('öffnet eine Schatztruhe mit Hinweis und Belohnungsfeld', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Schatztruhe 1/ }))
    expect(screen.getByText(/Diese Truhe öffnet sich bei/)).toBeTruthy()
    expect(screen.getByLabelText(/Deine Belohnung für diese Truhe/)).toBeTruthy()
  })

  it('begrüßt mit der Tages-Intention und speichert sie', () => {
    localStorage.clear()
    render(<App />)
    fireEvent.change(screen.getByLabelText(/Was möchtest du heute gern machen\? 🌷/), {
      target: { value: 'Es mir gemütlich machen' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Speichern & los geht’s/ }))
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    const key = Object.keys(stored.answers).find((entry: string) => entry.startsWith('intention-'))
    expect(key).toBeDefined()
    expect(stored.answers[key!]).toBe('Es mir gemütlich machen')
  })

  it('öffnet die Einstellungen und wechselt die Schriftart', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Erinnerungen/ }))
    expect(screen.getByText(/Pop-ups erscheinen nur/)).toBeTruthy()
    fireEvent.click(screen.getByLabelText(/Rund & freundlich/))
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(stored.font).toBe('round')
  })

  it('zeigt den Pomodoro-Timer mit Startfunktion', () => {
    render(<App />)
    expect(screen.getByLabelText('Pomodoro-Timer')).toBeTruthy()
    expect(screen.getByText('45:00')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Start ▶️/ }))
    expect(screen.getByRole('button', { name: /Pause ⏸️/ })).toBeTruthy()
  })

  it('öffnet den Zeitplan mit echtem Datum und verschiebt Missionen', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Zeitplan/ }))
    expect(screen.getByText(/Dein Reset-Zeitplan/)).toBeTruthy()
    expect(screen.getByText(/Heute ist/)).toBeTruthy()
    const dateInput = screen.getAllByLabelText(/Verschieben:/)[0]
    fireEvent.change(dateInput, { target: { value: '2027-02-01' } })
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(Object.values(stored.scheduleMoves)).toContain('2027-02-01')
  })

  it('benennt eine Quest um und speichert den neuen Titel', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Welt 1: Closing Chapters' }))
    fireEvent.click(screen.getByRole('button', { name: /Memory Lane umbenennen/ }))
    fireEvent.change(screen.getByLabelText('Neuer Quest-Titel'), {
      target: { value: 'Meine Erinnerungsreise' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Speichern 💾/ }))
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(stored.customTitles['memory-lane']).toBe('Meine Erinnerungsreise')
    expect(screen.getAllByText(/Meine Erinnerungsreise/).length).toBeGreaterThan(0)
  })

  it('zeigt das echte Finale mit Plan bei 100 % Fortschritt', () => {
    const state = createInitialState()
    for (const world of WORLDS) {
      for (const quest of world.quests) {
        if (!isRequiredQuest(quest)) continue
        for (const step of quest.steps) state.stepsDone[step.id] = true
      }
    }
    state.answers['lw-vision'] = 'Ein Jahr voll GNADE.'
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Zum großen Finale/ }))
    expect(screen.queryByText(/Diese Abschlusszeremonie erscheint/)).toBeNull()
    expect(screen.getByText(/Du hast es wirklich geschafft/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Meinen fertigen 2027-Plan öffnen/ }))
    expect(screen.getByText(/Ein Jahr voll GNADE/)).toBeTruthy()
  })

  it('schlägt flexible Zusatz-Missionen vor und plant sie für heute ein', () => {
    vi.useFakeTimers({ now: new Date('2026-12-28T12:00:00') })
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Zeitplan/ }))
    expect(screen.getByText(/Wenn du heute noch Zeit & Energie hast/)).toBeTruthy()
    fireEvent.click(screen.getAllByRole('button', { name: /Heute einplanen/ })[0])
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(Object.values(stored.scheduleMoves)).toContain(todayKey())
  })

  it('zeigt Care-Check-ins vor Welt und Häkchen, ohne Care als Quest zu zählen', () => {
    const state = createInitialState()
    state.answers[`welcomed-${todayKey()}`] = 'true'
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Welt 1: Closing Chapters' }))
    expect(screen.getByRole('dialog', { name: 'Care-Check-in' })).toBeTruthy()
    expect(screen.queryByText('Memory Lane')).toBeNull()
    fireEvent.click(screen.getByLabelText(/Duschen/))
    let stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    const day = Object.values(stored.dailyCare)[0] as Record<string, boolean>
    expect(day['mc-shower']).toBe(true)
    expect(stored.stepsDone).toEqual({})
    fireEvent.click(screen.getByRole('button', { name: /Schon nachgeschaut – weiter/ }))
    expect(screen.getByText('Memory Lane')).toBeTruthy()
    fireEvent.click(screen.getByLabelText(/Ordner „2026 – Memory Lane“ anlegen/))
    expect(screen.getByRole('dialog', { name: 'Care-Check-in' })).toBeTruthy()
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(stored.stepsDone['ml-1']).toBeUndefined()
    fireEvent.click(screen.getByRole('button', { name: /Schon nachgeschaut – weiter/ }))
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(stored.stepsDone['ml-1']).toBe(true)
  })

  it('speichert persönliche To-dos und Wünsche getrennt vom Quest-Fortschritt', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Daily Care/ }))
    fireEvent.change(screen.getByLabelText('Neuer Punkt für meinen Tag'), {
      target: { value: 'Sims spielen' },
    })
    fireEvent.change(screen.getByLabelText('Art'), { target: { value: 'want' } })
    fireEvent.change(screen.getByLabelText('Erinnerung (optional)'), { target: { value: '14:00' } })
    fireEvent.click(screen.getByRole('button', { name: /Hinzufügen/ }))
    let stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(stored.personalItems[0]).toMatchObject({ text: 'Sims spielen', kind: 'want', remindAt: '14:00' })
    expect(stored.stepsDone).toEqual({})
    fireEvent.click(screen.getByLabelText('Sims spielen'))
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(stored.personalItems[0].done).toBe(true)
    expect(stored.stepsDone).toEqual({})
  })

  it('zeigt die laufende Reset-Zeit und pausiert sie auf Knopfdruck', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Welt 1: Closing Chapters' }))
    expect(screen.getByLabelText('Aktuelle Reset-Zeit')).toBeTruthy()
    let stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(stored.resetActivity.current).toMatchObject({ worldId: 'closing-chapters', running: true })
    fireEvent.click(screen.getByRole('button', { name: 'Pause ⏸️' }))
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    expect(stored.resetActivity.current.running).toBe(false)
  })

  it('zeigt nach langer Reset-Zeit einen Pausen-Dialog mit eigenen Tagespunkten', () => {
    vi.useFakeTimers({ now: new Date('2026-12-28T12:00:00Z') })
    const state = createInitialState()
    state.careSettings.checkEnabled = false
    state.careSettings.breakAfterMin = 5
    state.answers[`welcomed-${todayKey()}`] = 'true'
    state.personalItems = [
      {
        id: 'personal-sims',
        date: todayKey(),
        text: 'Sims spielen',
        kind: 'want',
        done: false,
        createdAt: new Date().toISOString(),
      },
    ]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Welt 1: Closing Chapters' }))
    act(() => {
      vi.advanceTimersByTime(5 * 60 * 1000)
    })
    expect(screen.getByRole('dialog', { name: 'Pause und dein Tag' })).toBeTruthy()
    expect(screen.getByText(/Sims spielen/)).toBeTruthy()
  })
})
