import { describe, expect, it } from 'vitest'
import { DEFAULT_REMINDER_TIMES, isPersonalReminderDue, REMINDERS } from './reminders'
import { DAILY_CARE_GROUPS } from './worlds'
import type { PersonalDayItem } from '../types'

describe('Care-Erinnerungen', () => {
  it('haben gültige Standard-Uhrzeiten und liebevolle Texte', () => {
    for (const reminder of REMINDERS) {
      expect(reminder.defaultTime).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/)
      expect(reminder.message.length).toBeGreaterThan(20)
      expect(DEFAULT_REMINDER_TIMES[reminder.id]).toBe(reminder.defaultTime)
    }
  })

  it('Checklisten verweisen auf vorhandene Daily-Care-Einträge', () => {
    const ids = new Set(DAILY_CARE_GROUPS.flatMap((group) => group.items.map((item) => item.id)))
    for (const reminder of REMINDERS) {
      for (const itemId of reminder.checklist ?? []) {
        expect(ids.has(itemId)).toBe(true)
      }
    }
  })

  it('enthält mehrere Hund-Runden und den Hyperfokus-Schutz', () => {
    expect(REMINDERS.filter((reminder) => reminder.id.startsWith('dog')).length).toBeGreaterThanOrEqual(4)
    const hyperfocus = REMINDERS.find((reminder) => reminder.id === 'hyperfocus')
    expect(hyperfocus?.message).toContain('anderes')
    expect(hyperfocus?.message).toContain('Dusche')
    expect(hyperfocus?.message).not.toContain('Schlafanzug')
  })
})

describe('Persönliche Tages-Erinnerungen', () => {
  const item: PersonalDayItem = {
    id: 'personal-sims',
    date: '2026-12-28',
    text: 'Sims spielen',
    kind: 'want',
    done: false,
    createdAt: '2026-12-28T08:00:00.000Z',
    remindAt: '14:00',
  }

  it('holt verpasste Zeiten nach, respektiert Erledigt und kommt nach Snooze wieder', () => {
    expect(isPersonalReminderDue(item, '13:59')).toBe(false)
    expect(isPersonalReminderDue(item, '14:00')).toBe(true)
    expect(isPersonalReminderDue(item, '15:00')).toBe(true)
    expect(isPersonalReminderDue(item, '15:00', '14:00')).toBe(false)
    expect(isPersonalReminderDue(item, '15:00', '14:00', '15:00')).toBe(true)
    expect(isPersonalReminderDue({ ...item, done: true }, '15:00')).toBe(false)
  })
})
