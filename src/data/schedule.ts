import { WORLDS } from './worlds'
import { isRequiredQuest, type Quest } from '../types'

export const RESET_START = '2026-12-28'

export interface ScheduleAssignment {
  date: string
  questId: string
  part: number
}

export interface ScheduleDay {
  date: string
  assignments: ScheduleAssignment[]
  rest: boolean
  note?: string
}

export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T12:00:00`)
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

export function assignmentKey(questId: string, part: number): string {
  return `${questId}:${part}`
}

function decemberDays(): ScheduleDay[] {
  const plan: { date: string; questIds: string[]; note?: string; rest?: boolean }[] = [
    { date: '2026-12-28', questIds: ['memory-lane', 'year-in-review'], note: 'Ankommen & Erinnerungen sammeln 🕯️' },
    { date: '2026-12-29', questIds: ['gratitude-garden', 'unfinished-business'], note: 'Dankbarkeit & Offenes sortieren 🌷' },
    { date: '2026-12-30', questIds: ['leave-it-behind', 'dear-future-me'], note: 'Loslassen & Brief an dich 💌' },
    { date: '2026-12-31', questIds: ['into-gods-hands', 'time-capsule'], note: 'Nur Closing Chapters – 2026 bewusst abschließen. 🕯️🕊️' },
    { date: '2027-01-01', questIds: [], rest: true, note: 'Neues Jahr ohne Reset-Druck – nur Daily Care und Träumen. 🌟🛋️' },
  ]
  return plan.map((entry) => ({
    date: entry.date,
    rest: entry.rest ?? false,
    note: entry.note,
    assignments: entry.questIds.map((questId) => ({ date: entry.date, questId, part: 1 })),
  }))
}

export function buildSchedule(): ScheduleDay[] {
  const days = decemberDays()
  const slots: { quest: Quest; part: number; worldId: string }[] = []
  for (const world of WORLDS.slice(1)) {
    for (const quest of world.quests) {
      if (!isRequiredQuest(quest)) continue
      const parts = quest.type === 'boss' ? 2 : 1
      for (let part = 1; part <= parts; part++) slots.push({ quest, part, worldId: world.id })
    }
  }

  let cursor = 0
  let date = '2027-01-02'
  let workingDays = 0
  while (cursor < slots.length) {
    if (workingDays >= 5) {
      days.push({ date, assignments: [], rest: true, note: 'Puffer & Lieblingstag – der Plan wartet auf dich. 🛋️🐕' })
      date = addDays(date, 1)
      workingDays = 0
      continue
    }
    const slot = slots[cursor]
    const assignments: ScheduleAssignment[] = [{ date, questId: slot.quest.id, part: slot.part }]
    const isBoss = slot.quest.type === 'boss'
    if (!isBoss && cursor + 1 < slots.length && slots[cursor + 1].quest.type !== 'boss') {
      const next = slots[cursor + 1]
      assignments.push({ date, questId: next.quest.id, part: next.part })
      cursor += 1
    }
    days.push({
      date,
      assignments,
      rest: false,
      note: isBoss
        ? `Boss-Zeit: ${slot.quest.title}${slot.part === 2 ? ' (Fortsetzung)' : ''} – in Sessions, ohne Eile. 👑`
        : undefined,
    })
    cursor += 1
    workingDays += 1
    date = addDays(date, 1)
  }
  return days
}

export function applyMoves(
  days: ScheduleDay[],
  moves: Record<string, string>,
): ScheduleDay[] {
  const moved = days.map((day) => ({
    ...day,
    assignments: day.assignments.filter(
      (assignment) => !moves[assignmentKey(assignment.questId, assignment.part)],
    ),
  }))
  for (const day of days) {
    for (const assignment of day.assignments) {
      const target = moves[assignmentKey(assignment.questId, assignment.part)]
      if (!target) continue
      const targetDay = moved.find((entry) => entry.date === target)
      if (targetDay) {
        targetDay.assignments.push({ ...assignment, date: target })
      }
    }
  }
  return moved
}

export function formatGermanDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('de-DE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

export function resetDayLabel(todayIso: string): string {
  const start = new Date(`${RESET_START}T12:00:00`).getTime()
  const today = new Date(`${todayIso}T12:00:00`).getTime()
  const diff = Math.round((today - start) / 86400000)
  if (diff < 0) return `Start in ${-diff} ${-diff === 1 ? 'Tag' : 'Tagen'} 🎀`
  return `Tag ${diff + 1} deines Abenteuers 🐾`
}
