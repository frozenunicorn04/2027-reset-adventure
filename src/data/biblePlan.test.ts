import { describe, expect, it } from 'vitest'
import { BIBLE_PLAN, BIBLE_PLAN_DAYS } from './biblePlan'

describe('Bibel-Begleiter', () => {
  it('hat 365 Tage und beginnt in 1. Mose', () => {
    expect(BIBLE_PLAN).toHaveLength(BIBLE_PLAN_DAYS)
    expect(BIBLE_PLAN[0]).toContain('1. Mose')
  })

  it('endet in der Offenbarung', () => {
    expect(BIBLE_PLAN[BIBLE_PLAN_DAYS - 1]).toContain('Offenbarung')
  })

  it('legt für jeden Tag einen Abschnitt fest', () => {
    for (const day of BIBLE_PLAN) {
      expect(day.length).toBeGreaterThan(0)
    }
  })
})
