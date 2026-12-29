import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { createInitialState, isWorldComplete } from '../state/logic'
import { isRequiredQuest } from '../types'
import { WORLDS } from './worlds'

function read(path: string): string {
  return readFileSync(`${process.cwd()}/${path}`, 'utf8')
}

describe('Welt-Verweise nach der Neuordnung', () => {
  it('verwendet Welt-Titel statt hardcodierter Nummern', () => {
    const content = `${JSON.stringify(WORLDS)}${read('src/components/PlanView.tsx')}${read('src/components/Finale.tsx')}`
    expect(content).not.toMatch(/Welt(?:en)?\s+\d+/)
  })

  it('beschreibt Dreams & 2027 Planning als frühe Welt ohne fremde Voraussetzungen', () => {
    const dreams = WORLDS.find((world) => world.id === 'dreams-2027-planning')
    expect(dreams?.number).toBe(2)
    expect(dreams?.intro).toContain('ohne Voraussetzung aus anderen Welten')
    const content = JSON.stringify(dreams)
    expect(content).not.toContain('letzte Welt')
    expect(content).not.toContain('Welten 1–9')
    expect(content).not.toContain('Life Organization')
    expect(content).not.toContain('Finale vorbereiten')
  })

  it('lässt einen bestehenden Abschluss durch die Textkorrektur unverändert', () => {
    const dreams = WORLDS.find((world) => world.id === 'dreams-2027-planning')
    expect(dreams).toBeDefined()
    const state = createInitialState()
    for (const quest of dreams!.quests.filter(isRequiredQuest)) {
      for (const step of quest.steps) state.stepsDone[step.id] = true
    }
    expect(isWorldComplete(dreams!, state)).toBe(true)
  })
})
