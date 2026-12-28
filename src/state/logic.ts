import { isRequiredQuest, type GameState, type Quest, type World } from '../types'
import { DEFAULT_REMINDER_ENABLED, DEFAULT_REMINDER_TIMES } from '../data/reminders'

export const STORAGE_KEY = 'reset-adventure-2027:v1'
export const XP_PER_LEVEL = 150

export function createInitialState(): GameState {
  return {
    version: 1,
    stepsDone: {},
    answers: {},
    dailyCare: {},
    lowEnergy: false,
    startedAt: new Date().toISOString(),
    bibleDay: 1,
    chestRewards: {},
    font: 'handwritten',
    reminderTimes: { ...DEFAULT_REMINDER_TIMES },
    reminderEnabled: { ...DEFAULT_REMINDER_ENABLED },
    timerSettings: { focusMin: 45, breakMin: 10, visible: true },
    timerLog: {},
    scheduleMoves: {},
    customTitles: {},
  }
}

export function isQuestComplete(quest: Quest, state: GameState): boolean {
  if (quest.steps.length === 0) return false
  return quest.steps.every((step) => state.stepsDone[step.id] === true)
}

export function completedQuests(worlds: World[], state: GameState): Quest[] {
  return worlds.flatMap((world) => world.quests).filter((quest) => isQuestComplete(quest, state))
}

export function totalXp(worlds: World[], state: GameState): number {
  return completedQuests(worlds, state).reduce((sum, quest) => sum + quest.xp, 0)
}

export function levelForXp(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1
}

export function xpForNextLevel(xp: number): { current: number; needed: number } {
  const current = xp % XP_PER_LEVEL
  return { current, needed: XP_PER_LEVEL }
}

export function worldProgress(world: World, state: GameState): { done: number; total: number } {
  const required = world.quests.filter(isRequiredQuest)
  const done = required.filter((quest) => isQuestComplete(quest, state)).length
  return { done, total: required.length }
}

export function isWorldComplete(world: World, state: GameState): boolean {
  const { done, total } = worldProgress(world, state)
  return total > 0 && done === total
}

export function overallProgress(
  worlds: World[],
  state: GameState,
): { done: number; total: number; percent: number } {
  const required = worlds
    .filter((world) => !world.planned)
    .flatMap((world) => world.quests)
    .filter(isRequiredQuest)
  const done = required.filter((quest) => isQuestComplete(quest, state)).length
  const total = required.length
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) }
}

export interface NextAction {
  world: World
  quest: Quest
  stepId: string
  stepTitle: string
}

export function nextAction(worlds: World[], state: GameState): NextAction | null {
  for (const world of worlds) {
    if (world.planned) continue
    for (const quest of world.quests) {
      if (!isRequiredQuest(quest)) continue
      const openStep = quest.steps.find((step) => !state.stepsDone[step.id])
      if (openStep) {
        return { world, quest, stepId: openStep.id, stepTitle: openStep.title }
      }
    }
  }
  return null
}

export function questTitle(quest: Quest, state: GameState): string {
  return state.customTitles[quest.id] ?? quest.title
}

export function todayKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10)
}

export function parseState(raw: string): GameState {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('Die Datei enthält kein gültiges JSON.')
  }
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Ungültiges Backup-Format.')
  }
  const candidate = parsed as Partial<GameState>
  if (candidate.version !== 1) {
    throw new Error('Unbekannte Backup-Version.')
  }
  if (
    typeof candidate.stepsDone !== 'object' ||
    candidate.stepsDone === null ||
    typeof candidate.answers !== 'object' ||
    candidate.answers === null ||
    typeof candidate.dailyCare !== 'object' ||
    candidate.dailyCare === null
  ) {
    throw new Error('Dem Backup fehlen Pflichtfelder.')
  }
  return {
    version: 1,
    stepsDone: candidate.stepsDone,
    answers: candidate.answers,
    dailyCare: candidate.dailyCare,
    lowEnergy: candidate.lowEnergy === true,
    startedAt: typeof candidate.startedAt === 'string' ? candidate.startedAt : new Date().toISOString(),
    bibleDay:
      typeof candidate.bibleDay === 'number' && candidate.bibleDay >= 1 && candidate.bibleDay <= 365
        ? Math.floor(candidate.bibleDay)
        : 1,
    chestRewards:
      typeof candidate.chestRewards === 'object' && candidate.chestRewards !== null
        ? candidate.chestRewards
        : {},
    font:
      candidate.font === 'round' || candidate.font === 'classic' || candidate.font === 'handwritten'
        ? candidate.font
        : 'handwritten',
    reminderTimes: {
      ...DEFAULT_REMINDER_TIMES,
      ...(typeof candidate.reminderTimes === 'object' && candidate.reminderTimes !== null
        ? candidate.reminderTimes
        : {}),
    },
    reminderEnabled: {
      ...DEFAULT_REMINDER_ENABLED,
      ...(typeof candidate.reminderEnabled === 'object' && candidate.reminderEnabled !== null
        ? candidate.reminderEnabled
        : {}),
    },
    timerSettings: {
      focusMin:
        typeof candidate.timerSettings?.focusMin === 'number' ? candidate.timerSettings.focusMin : 45,
      breakMin:
        typeof candidate.timerSettings?.breakMin === 'number' ? candidate.timerSettings.breakMin : 10,
      visible:
        typeof candidate.timerSettings?.visible === 'boolean' ? candidate.timerSettings.visible : true,
    },
    timerLog:
      typeof candidate.timerLog === 'object' && candidate.timerLog !== null ? candidate.timerLog : {},
    scheduleMoves:
      typeof candidate.scheduleMoves === 'object' && candidate.scheduleMoves !== null
        ? candidate.scheduleMoves
        : {},
    customTitles:
      typeof candidate.customTitles === 'object' && candidate.customTitles !== null
        ? candidate.customTitles
        : {},
  }
}

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    return parseState(raw)
  } catch {
    return createInitialState()
  }
}

export function saveState(state: GameState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
