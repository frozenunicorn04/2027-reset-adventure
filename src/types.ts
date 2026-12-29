export type QuestType = 'main' | 'mini' | 'discovery' | 'decision' | 'boss' | 'bonus'

export interface QuestStep {
  id: string
  title: string
}

export interface ReflectionField {
  id: string
  label: string
  hint?: string
}

export interface Quest {
  id: string
  title: string
  description: string
  purpose: string
  type: QuestType
  xp: number
  phase?: string
  steps: QuestStep[]
  fields?: ReflectionField[]
}

export interface World {
  id: string
  number: number
  title: string
  subtitle: string
  goal: string
  intro: string
  icon: string
  color: string
  quests: Quest[]
  planned?: boolean
  previewGoals?: string[]
}

export type FontChoice = 'handwritten' | 'round' | 'classic'

export interface TimerLogEntry {
  focusMin: number
  breakMin: number
  sessions: number
}

export interface PersonalDayItem {
  id: string
  date: string
  text: string
  kind: 'todo' | 'want'
  done: boolean
  createdAt: string
  remindAt?: string
}

export interface CareSettings {
  checkEnabled: boolean
  checkMode: 'world' | 'step'
  breakEnabled: boolean
  breakAfterMin: number
  repeatEveryMin: number
}

export interface ResetSession {
  worldId: string
  startedAt: string
  elapsedSeconds: number
  running: boolean
  lastUpdatedAt: string
  lastNudgeAt?: string
}

export interface ResetActivityDay {
  activeSeconds: number
  sessions: number
}

export interface ResetActivityState {
  current: ResetSession | null
  days: Record<string, ResetActivityDay>
}

export interface GameState {
  version: 1
  stepsDone: Record<string, boolean>
  answers: Record<string, string>
  dailyCare: Record<string, Record<string, boolean>>
  lowEnergy: boolean
  startedAt: string
  bibleDay: number
  chestRewards: Record<string, string>
  font: FontChoice
  reminderTimes: Record<string, string>
  reminderEnabled: Record<string, boolean>
  timerSettings: { focusMin: number; breakMin: number; visible: boolean }
  timerLog: Record<string, TimerLogEntry>
  scheduleMoves: Record<string, string>
  customTitles: Record<string, string>
  personalItems: PersonalDayItem[]
  careSettings: CareSettings
  resetActivity: ResetActivityState
}

export const QUEST_TYPE_LABELS: Record<QuestType, string> = {
  main: 'Hauptmission',
  mini: 'Mini-Quest',
  discovery: 'Discovery',
  decision: 'Entscheidung',
  boss: 'Boss-Quest',
  bonus: 'Bonus',
}

export function isRequiredQuest(quest: Quest): boolean {
  return quest.type === 'main' || quest.type === 'boss'
}
