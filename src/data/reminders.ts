export interface ReminderDef {
  id: string
  emoji: string
  title: string
  message: string
  defaultTime: string
  checklist?: string[]
}

export const REMINDERS: ReminderDef[] = [
  {
    id: 'dog-morning',
    emoji: '🐕',
    title: 'Morgenrunde mit dem Hund',
    message: 'Guten Morgen! 🐕🌅 Zeit für eine kurze Runde mit dem Hund – kurz und öfter statt lang. Frische Luft für euch beide! 💕🌳',
    defaultTime: '08:00',
  },
  {
    id: 'morning',
    emoji: '🌅',
    title: 'Guten Morgen, du Lieber! ☀️',
    message:
      'Bevor wir starten, darfst du kurz für dich sorgen – Häkchen für Häkchen, ganz ohne Druck. 💛 Nichts davon musst du dir verdienen. Und danach: Was sind deine To-dos, bevor wir starten? ✍️✨',
    defaultTime: '09:00',
    checklist: ['mc-rise', 'mc-teeth', 'mc-care', 'mc-hair', 'mc-bed', 'mc-breakfast', 'dc-meds', 'mc-prayer', 'dc-food'],
  },
  {
    id: 'drink-1',
    emoji: '💧',
    title: 'Kleine Trinkpause',
    message: 'Ein Glas Wasser gefällig? 💧🥤 Deine 2 Liter dürfen in kleinen Portionen über den Tag verteilt sein. Du machst das großartig! ✨',
    defaultTime: '10:30',
  },
  {
    id: 'dog-midday',
    emoji: '🐕',
    title: 'Hund-Runde',
    message: 'Zeit für eine kurze Hund-Runde! 🐕🌳 Frische Luft für euch beide – schon ein kleiner Spaziergang zählt. 💕',
    defaultTime: '12:30',
  },
  {
    id: 'drink-2',
    emoji: '💧',
    title: 'Kleine Trinkpause',
    message: 'Trink-Erinnerung! 💧 Ein paar Schlucke Wasser – kleine Portionen über den Tag verteilt. 🥤😊',
    defaultTime: '13:00',
  },
  {
    id: 'midday',
    emoji: '🍽️',
    title: 'Mittags-Check',
    message: 'Hast du schon gegessen? 🍽️💛 Wenn nicht, ist jetzt ein guter Moment. Danach gern kurz an die frische Luft? 🌬️🌿',
    defaultTime: '13:30',
  },
  {
    id: 'drink-3',
    emoji: '💧',
    title: 'Kleine Trinkpause',
    message: 'Wasser-Pause! 💧🥤 Ein Glas in Ruhe trinken – dein Körper sagt danke. ✨',
    defaultTime: '15:30',
  },
  {
    id: 'hyperfocus',
    emoji: '🫧',
    title: 'Love-Check',
    message:
      'Sitzst du noch im Schlafanzug? 💛 Zeit für Dusche, frische Kleidung und eine echte Pause. Und ganz wichtig: Gibt es gerade etwas anderes, das du eigentlich machen wolltest? 💭 Der Reset läuft nicht weg. 🐇🌷',
    defaultTime: '15:00',
  },
  {
    id: 'dog-afternoon',
    emoji: '🐕',
    title: 'Hund-Runde',
    message: 'Zeit für die nächste kurze Runde mit dem Hund! 🐕💕 Kurz und öfter – genau richtig. 🌳✨',
    defaultTime: '16:30',
  },
  {
    id: 'drink-4',
    emoji: '💧',
    title: 'Kleine Trinkpause',
    message: 'Letzte Trink-Erinnerung für heute! 💧🥤 Ein Glas Wasser, dann hast du den Tag gut versorgt. 😊',
    defaultTime: '18:00',
  },
  {
    id: 'dog-evening',
    emoji: '🐕',
    title: 'Abendrunde mit dem Hund',
    message: 'Zeit für die letzte Runde mit dem Hund! 🐕🌙 Ein kleiner Spaziergang zum Tagesabschluss. 💕',
    defaultTime: '19:00',
  },
  {
    id: 'evening',
    emoji: '🌙',
    title: 'Abend-Check',
    message: 'Zähne 🪥, Gesichtspflege 🧴, zur Ruhe kommen 😌 – Gute Nacht und bis morgen! 💤💛 Du hast heute genug getan.',
    defaultTime: '20:30',
  },
]

export const DEFAULT_REMINDER_TIMES: Record<string, string> = Object.fromEntries(
  REMINDERS.map((reminder) => [reminder.id, reminder.defaultTime]),
)

export const DEFAULT_REMINDER_ENABLED: Record<string, boolean> = Object.fromEntries(
  REMINDERS.map((reminder) => [reminder.id, true]),
)
