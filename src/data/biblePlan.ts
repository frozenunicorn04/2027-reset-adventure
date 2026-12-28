interface Book {
  name: string
  chapters: number
}

const BOOKS: Book[] = [
  { name: '1. Mose', chapters: 50 },
  { name: '2. Mose', chapters: 40 },
  { name: '3. Mose', chapters: 27 },
  { name: '4. Mose', chapters: 36 },
  { name: '5. Mose', chapters: 34 },
  { name: 'Josua', chapters: 24 },
  { name: 'Richter', chapters: 21 },
  { name: 'Rut', chapters: 4 },
  { name: '1. Samuel', chapters: 31 },
  { name: '2. Samuel', chapters: 24 },
  { name: '1. Könige', chapters: 22 },
  { name: '2. Könige', chapters: 25 },
  { name: '1. Chronik', chapters: 29 },
  { name: '2. Chronik', chapters: 36 },
  { name: 'Esra', chapters: 10 },
  { name: 'Nehemia', chapters: 13 },
  { name: 'Esther', chapters: 10 },
  { name: 'Hiob', chapters: 42 },
  { name: 'Psalmen', chapters: 150 },
  { name: 'Sprüche', chapters: 31 },
  { name: 'Prediger', chapters: 12 },
  { name: 'Hoheslied', chapters: 8 },
  { name: 'Jesaja', chapters: 66 },
  { name: 'Jeremia', chapters: 52 },
  { name: 'Klagelieder', chapters: 5 },
  { name: 'Hesekiel', chapters: 48 },
  { name: 'Daniel', chapters: 12 },
  { name: 'Hosea', chapters: 14 },
  { name: 'Joel', chapters: 3 },
  { name: 'Amos', chapters: 9 },
  { name: 'Obadja', chapters: 1 },
  { name: 'Jona', chapters: 4 },
  { name: 'Micha', chapters: 7 },
  { name: 'Nahum', chapters: 3 },
  { name: 'Habakuk', chapters: 3 },
  { name: 'Zephanja', chapters: 3 },
  { name: 'Haggai', chapters: 2 },
  { name: 'Sacharja', chapters: 14 },
  { name: 'Maleachi', chapters: 4 },
  { name: 'Matthäus', chapters: 28 },
  { name: 'Markus', chapters: 16 },
  { name: 'Lukas', chapters: 24 },
  { name: 'Johannes', chapters: 21 },
  { name: 'Apostelgeschichte', chapters: 28 },
  { name: 'Römer', chapters: 16 },
  { name: '1. Korinther', chapters: 16 },
  { name: '2. Korinther', chapters: 13 },
  { name: 'Galater', chapters: 6 },
  { name: 'Epheser', chapters: 6 },
  { name: 'Philipper', chapters: 4 },
  { name: 'Kolosser', chapters: 4 },
  { name: '1. Thessalonicher', chapters: 5 },
  { name: '2. Thessalonicher', chapters: 3 },
  { name: '1. Timotheus', chapters: 6 },
  { name: '2. Timotheus', chapters: 4 },
  { name: 'Titus', chapters: 3 },
  { name: 'Philemon', chapters: 1 },
  { name: 'Hebräer', chapters: 13 },
  { name: 'Jakobus', chapters: 5 },
  { name: '1. Petrus', chapters: 5 },
  { name: '2. Petrus', chapters: 3 },
  { name: '1. Johannes', chapters: 5 },
  { name: '2. Johannes', chapters: 1 },
  { name: '3. Johannes', chapters: 1 },
  { name: 'Judas', chapters: 1 },
  { name: 'Offenbarung', chapters: 22 },
]

export const BIBLE_PLAN_DAYS = 365

function buildPlan(): string[] {
  const flat: { book: string; chapter: number }[] = []
  for (const book of BOOKS) {
    for (let chapter = 1; chapter <= book.chapters; chapter++) {
      flat.push({ book: book.name, chapter })
    }
  }
  const total = flat.length
  const plan: string[] = []
  for (let day = 1; day <= BIBLE_PLAN_DAYS; day++) {
    const start = Math.round(((day - 1) * total) / BIBLE_PLAN_DAYS)
    const end = Math.round((day * total) / BIBLE_PLAN_DAYS)
    const parts: string[] = []
    let index = start
    while (index < end) {
      const book = flat[index].book
      const first = flat[index].chapter
      let last = first
      while (index < end && flat[index].book === book) {
        last = flat[index].chapter
        index++
      }
      parts.push(first === last ? `${book} ${first}` : `${book} ${first}–${last}`)
    }
    plan.push(parts.join(' · '))
  }
  return plan
}

export const BIBLE_PLAN: string[] = buildPlan()
