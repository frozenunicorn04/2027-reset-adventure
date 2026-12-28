import { describe, expect, it } from 'vitest'
import { WORLDS } from './worlds'
import { isRequiredQuest } from '../types'
import { applyMoves, assignmentKey, buildSchedule, resetDayLabel } from './schedule'

describe('Reset-Zeitplan', () => {
  const days = buildSchedule()

  it('beginnt am 28.12.2026 und der 31.12. gehört nur Closing Chapters', () => {
    expect(days[0].date).toBe('2026-12-28')
    const silvester = days.find((day) => day.date === '2026-12-31')
    expect(silvester).toBeDefined()
    expect(
      silvester!.assignments.every((assignment) =>
        ['into-gods-hands', 'time-capsule'].includes(assignment.questId),
      ),
    ).toBe(true)
  })

  it('enthält alle Hauptmissionen – Boss-Quests über zwei Tage', () => {
    const required = WORLDS.flatMap((world) => world.quests).filter(isRequiredQuest)
    const ids = days.flatMap((day) => day.assignments.map((assignment) => assignment.questId))
    for (const quest of required) {
      const expected = quest.type === 'boss' ? 2 : 1
      expect(ids.filter((id) => id === quest.id)).toHaveLength(expected)
    }
  })

  it('hat Ruhetage und aufsteigende Daten', () => {
    expect(days.some((day) => day.rest)).toBe(true)
    const dates = days.map((day) => day.date)
    expect([...dates].sort()).toEqual(dates)
  })

  it('Verschieben bewegt eine Mission auf einen anderen Tag', () => {
    const moved = applyMoves(days, { [assignmentKey('memory-lane', 1)]: '2027-01-05' })
    const target = moved.find((day) => day.date === '2027-01-05')
    expect(target!.assignments.some((assignment) => assignment.questId === 'memory-lane')).toBe(true)
    const source = moved.find((day) => day.date === '2026-12-28')
    expect(source!.assignments.some((assignment) => assignment.questId === 'memory-lane')).toBe(false)
  })

  it('Datums-Labels reagieren auf das echte Datum', () => {
    expect(resetDayLabel('2026-12-28')).toContain('Tag 1')
    expect(resetDayLabel('2026-12-29')).toContain('Tag 2')
    expect(resetDayLabel('2026-12-27')).toContain('Start in 1 Tag')
  })

  it('endet spätestens am 31.01.2027 und legt analoge Kalender in den Dezember', () => {
    const lastDate = days[days.length - 1].date
    expect(lastDate <= '2027-01-31').toBe(true)
    const december30 = days.find((day) => day.date === '2026-12-30')
    expect(december30!.assignments.some((assignment) => assignment.questId === 'kalender-analog')).toBe(true)
    const january = days.filter((day) => day.date.startsWith('2027-01'))
    expect(january.some((day) => day.assignments.some((assignment) => assignment.questId === 'kalender-analog'))).toBe(false)
  })

  it('folgt der neuen Weg-Reihenfolge und plant Dreams & Planning im Dezember', () => {
    expect(WORLDS.map((world) => world.id)).toEqual([
      'closing-chapters',
      'dreams-2027-planning',
      'faith-spiritual-life',
      'mind-personal-growth',
      'health-selfcare',
      'home-reset',
      'digital-reset',
      'life-organization',
      'financial-reset',
      'creativity-cozy-life',
    ])
    expect(WORLDS.map((world) => world.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])

    const decemberIds = days
      .filter((day) => day.date.startsWith('2026-12'))
      .flatMap((day) => day.assignments.map((assignment) => assignment.questId))
    expect(decemberIds).toContain('lebensvision-wort')
    expect(decemberIds).toContain('vision-board')
    expect(decemberIds).toContain('ziele-7-lebensbereiche')
    expect(decemberIds).toContain('januar-plan')

    const januaryIds = days
      .filter((day) => day.date.startsWith('2027-01'))
      .flatMap((day) => day.assignments.map((assignment) => assignment.questId))
    expect(januaryIds).not.toContain('lebensvision-wort')
    expect(januaryIds).not.toContain('vision-board')
    const firstJanuary = days.find((day) => day.date === '2027-01-02')
    expect(firstJanuary!.assignments[0].questId).toBe('glaubensvision-2027')
  })
})
