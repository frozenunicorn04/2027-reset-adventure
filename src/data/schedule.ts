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
    {
      date: '2026-12-28',
      questIds: ['memory-lane', 'year-in-review', 'lebensvision-wort', 'vision-board', 'bucket-list-projekte'],
      note: 'Ankommen, Erinnerungen & deine Vision für 2027 🕯️🌠',
    },
    {
      date: '2026-12-29',
      questIds: ['gratitude-garden', 'unfinished-business', 'ziele-7-lebensbereiche', 'beziehungen-gemeinschaft-2027', 'saisonale-quartalsplanung'],
      note: 'Dankbarkeit, Offenes & deine 7 Lebensbereiche 🌷🎯 (Ziele Teil 1)',
    },
    {
      date: '2026-12-30',
      questIds: ['leave-it-behind', 'dear-future-me', 'kalender-analog', 'ziele-7-lebensbereiche', 'januar-plan', 'erste-schritte-jahreskalender'],
      note: 'Loslassen, Brief, analoge Kalender, Ziele (Teil 2) & Januar-Plan – viel heute, Pausen einplanen 💛💌📅',
    },
    { date: '2026-12-31', questIds: ['into-gods-hands', 'time-capsule'], note: 'Nur Closing Chapters – 2026 bewusst abschließen. 🕯️🕊️' },
    { date: '2027-01-01', questIds: [], rest: true, note: 'Neues Jahr ohne Reset-Druck – nur Daily Care und Träumen. 🌟🛋️' },
  ]
  return plan.map((entry) => ({
    date: entry.date,
    rest: entry.rest ?? false,
    note: entry.note,
    assignments: entry.questIds.map((questId) => ({
      date: entry.date,
      questId,
      part: questId === 'ziele-7-lebensbereiche' ? (entry.date === '2026-12-29' ? 1 : 2) : 1,
    })),
  }))
}

export function buildSchedule(): ScheduleDay[] {
  const days = decemberDays()
  const slots: { quest: Quest; part: number; worldId: string }[] = []
  for (const world of WORLDS.filter(
    (entry) => !['closing-chapters', 'dreams-2027-planning'].includes(entry.id),
  )) {
    for (const quest of world.quests) {
      if (!isRequiredQuest(quest) || quest.id === 'kalender-analog') continue
      const parts = quest.type === 'boss' ? 2 : 1
      for (let part = 1; part <= parts; part++) slots.push({ quest, part, worldId: world.id })
    }
  }

  const restDays = new Set(['2027-01-15', '2027-01-29'])
  const workingDays: string[] = []
  for (let date = '2027-01-02'; date <= '2027-01-31'; date = addDays(date, 1)) {
    if (!restDays.has(date)) workingDays.push(date)
  }

  let cursor = 0
  let bossLeft = slots.filter((slot) => slot.quest.type === 'boss').length
  let normalLeft = slots.length - bossLeft
  let lastDate = '2027-01-01'

  for (let index = 0; index < workingDays.length && cursor < slots.length; index++) {
    const date = workingDays[index]
    lastDate = date
    const remainingWorking = workingDays.length - index
    const remainingNormalDays = Math.max(1, remainingWorking - bossLeft)
    const perDay = Math.max(1, Math.ceil(normalLeft / remainingNormalDays))

    if (slots[cursor].quest.type === 'boss') {
      const slot = slots[cursor]
      days.push({
        date,
        rest: false,
        assignments: [{ date, questId: slot.quest.id, part: slot.part }],
        note: `Boss-Zeit: ${slot.quest.title}${slot.part === 2 ? ' (Fortsetzung)' : ''} – in Sessions, ohne Eile. 👑`,
      })
      bossLeft -= 1
      cursor += 1
      continue
    }

    const assignments: ScheduleAssignment[] = []
    while (cursor < slots.length && assignments.length < perDay && slots[cursor].quest.type !== 'boss') {
      assignments.push({ date, questId: slots[cursor].quest.id, part: slots[cursor].part })
      cursor += 1
      normalLeft -= 1
    }
    days.push({ date, assignments, rest: false })
  }

  for (const date of [...restDays].sort()) {
    days.push({ date, assignments: [], rest: true, note: 'Puffer & Lieblingstag – der Plan wartet auf dich. 🛋️🐕' })
  }

  while (cursor < slots.length) {
    lastDate = addDays(lastDate, 1)
    const slot = slots[cursor]
    days.push({
      date: lastDate,
      rest: false,
      assignments: [{ date: lastDate, questId: slot.quest.id, part: slot.part }],
      note: 'Reserve-Zeit – nur falls du sie brauchst. 💛',
    })
    cursor += 1
  }
  days.sort((a, b) => a.date.localeCompare(b.date))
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
