import { describe, expect, it } from 'vitest'
import { WORLDS } from '../data/worlds'
import type { GameState } from '../types'
import {
  createInitialState,
  isQuestComplete,
  isWorldComplete,
  levelForXp,
  nextAction,
  overallProgress,
  parseState,
  totalXp,
  worldProgress,
} from './logic'

const world1 = WORLDS[0]

function stateWithSteps(stepIds: string[]): GameState {
  const state = createInitialState()
  for (const id of stepIds) state.stepsDone[id] = true
  return state
}

function allStepIds(questIndex: number): string[] {
  return world1.quests[questIndex].steps.map((step) => step.id)
}

describe('Quest-Abschluss', () => {
  it('ist erst komplett, wenn alle Schritte erledigt sind', () => {
    const quest = world1.quests[0]
    const partial = stateWithSteps([quest.steps[0].id])
    expect(isQuestComplete(quest, partial)).toBe(false)
    const full = stateWithSteps(allStepIds(0))
    expect(isQuestComplete(quest, full)).toBe(true)
  })

  it('lässt sich durch Öffnen eines Hakens wieder un-fertig machen', () => {
    const quest = world1.quests[0]
    const state = stateWithSteps(allStepIds(0))
    state.stepsDone[quest.steps[0].id] = false
    expect(isQuestComplete(quest, state)).toBe(false)
  })
})

describe('XP und Level', () => {
  it('summiert XP aller abgeschlossenen Quests inklusive Bonus', () => {
    const state = stateWithSteps([...allStepIds(0), ...allStepIds(7)])
    expect(totalXp(WORLDS, state)).toBe(50 + 20)
  })

  it('berechnet Level aus XP', () => {
    expect(levelForXp(0)).toBe(1)
    expect(levelForXp(149)).toBe(1)
    expect(levelForXp(150)).toBe(2)
    expect(levelForXp(300)).toBe(3)
  })
})

describe('Welt- und Gesamtfortschritt', () => {
  it('zählt nur Hauptmissionen, keine Bonus-Quests', () => {
    const state = stateWithSteps(allStepIds(7))
    const progress = worldProgress(world1, state)
    expect(progress.done).toBe(0)
    expect(progress.total).toBe(7)
    expect(isWorldComplete(world1, state)).toBe(false)
  })

  it('schließt eine Welt ab, wenn alle Hauptmissionen fertig sind', () => {
    const ids = world1.quests.filter((q) => q.type === 'main').flatMap((q) => q.steps.map((s) => s.id))
    const state = stateWithSteps(ids)
    expect(isWorldComplete(world1, state)).toBe(true)
    const overall = overallProgress(WORLDS, state)
    expect(overall.done).toBe(7)
    expect(overall.percent).toBe(Math.round((7 / overall.total) * 100))
  })

  it('ignoriert Welten in Planung beim Gesamtfortschritt', () => {
    const state = createInitialState()
    const progress = overallProgress(WORLDS, state)
    expect(progress.total).toBe(78)
    expect(progress.percent).toBe(0)
  })

  it('Glaubens-Missionen geben keine XP, zählen aber zum Fortschritt', () => {
    const faith = WORLDS.find((w) => w.id === 'faith-spiritual-life')
    expect(faith).toBeDefined()
    const quest = faith!.quests[0]
    const state = stateWithSteps(quest.steps.map((s) => s.id))
    expect(totalXp(WORLDS, state)).toBe(0)
    expect(worldProgress(faith!, state).done).toBe(1)
  })
})

describe('Nächste Aufgabe', () => {
  it('schlägt den ersten offenen Schritt der ersten offenen Hauptmission vor', () => {
    const state = createInitialState()
    const action = nextAction(WORLDS, state)
    expect(action?.world.id).toBe('closing-chapters')
    expect(action?.quest.id).toBe('memory-lane')
    expect(action?.stepId).toBe('ml-1')
  })

  it('rückt weiter, wenn Schritte erledigt werden', () => {
    const state = stateWithSteps(allStepIds(0))
    const action = nextAction(WORLDS, state)
    expect(action?.quest.id).toBe('year-in-review')
  })

  it('liefert null, wenn alles erledigt ist', () => {
    const ids = WORLDS.filter((w) => !w.planned)
      .flatMap((w) => w.quests)
      .flatMap((q) => q.steps.map((s) => s.id))
    const state = stateWithSteps(ids)
    expect(nextAction(WORLDS, state)).toBeNull()
  })
})

describe('Daily Care', () => {
  it('beeinflusst XP und Fortschritt nicht', () => {
    const state = createInitialState()
    state.dailyCare['2026-12-28'] = { 'mc-rise': true, 'dc-food': true }
    expect(totalXp(WORLDS, state)).toBe(0)
    expect(overallProgress(WORLDS, state).percent).toBe(0)
  })
})

describe('Backup Import', () => {
  it('akzeptiert einen gültigen Export', () => {
    const state = createInitialState()
    state.stepsDone['ml-1'] = true
    const parsed = parseState(JSON.stringify(state))
    expect(parsed.stepsDone['ml-1']).toBe(true)
  })

  it('weist ungültiges JSON und falsche Versionen zurück', () => {
    expect(() => parseState('kein json')).toThrow()
    expect(() => parseState(JSON.stringify({ version: 99 }))).toThrow()
    expect(() => parseState(JSON.stringify({ version: 1 }))).toThrow()
  })

  it('ergänzt Care-, Tageslisten- und Zeitfelder bei älteren Backups', () => {
    const legacy = JSON.parse(JSON.stringify(createInitialState())) as Record<string, unknown>
    delete legacy.personalItems
    delete legacy.careSettings
    delete legacy.resetActivity
    const parsed = parseState(JSON.stringify(legacy))
    expect(parsed.personalItems).toEqual([])
    expect(parsed.careSettings.checkEnabled).toBe(true)
    expect(parsed.careSettings.checkMode).toBe('step')
    expect(parsed.resetActivity).toEqual({ current: null, days: {} })
  })

  it('übernimmt persönliche Tagespunkte aus einem Export', () => {
    const state = createInitialState()
    state.personalItems = [
      {
        id: 'personal-1',
        date: '2026-12-28',
        text: 'Sims spielen',
        kind: 'want',
        done: false,
        createdAt: '2026-12-28T08:00:00.000Z',
        remindAt: '14:00',
      },
    ]
    const parsed = parseState(JSON.stringify(state))
    expect(parsed.personalItems[0]).toMatchObject({ text: 'Sims spielen', kind: 'want', remindAt: '14:00' })
    expect(totalXp(WORLDS, parsed)).toBe(0)
    expect(overallProgress(WORLDS, parsed).percent).toBe(0)
  })
})
