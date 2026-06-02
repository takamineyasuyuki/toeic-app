export type WeakItem = {
  id: string
  type: "vocabulary" | "grammar" | "reading"
  word?: string
  question?: string
  addedAt: string
}

export type StudyRecord = {
  date: string
  vocabulary: { correct: number; total: number }
  grammar: { correct: number; total: number }
  reading: { correct: number; total: number }
}

export type StreakData = {
  lastStudyDate: string
  currentStreak: number
}

const KEYS = {
  weakList: "toeic_weak_list",
  studyRecords: "toeic_study_records",
  streak: "toeic_streak",
}

export function getWeakList(): WeakItem[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(KEYS.weakList)
  return data ? JSON.parse(data) : []
}

export function addToWeakList(item: WeakItem) {
  const list = getWeakList()
  if (!list.find((i) => i.id === item.id)) {
    list.push(item)
    localStorage.setItem(KEYS.weakList, JSON.stringify(list))
  }
}

export function removeFromWeakList(id: string) {
  const list = getWeakList().filter((i) => i.id !== id)
  localStorage.setItem(KEYS.weakList, JSON.stringify(list))
}

export function isInWeakList(id: string): boolean {
  return getWeakList().some((i) => i.id === id)
}

export function saveStudyRecord(
  type: "vocabulary" | "grammar" | "reading",
  correct: number,
  total: number
) {
  const records: StudyRecord[] = JSON.parse(
    localStorage.getItem(KEYS.studyRecords) || "[]"
  )
  const today = new Date().toISOString().split("T")[0]
  const existing = records.find((r) => r.date === today)

  if (existing) {
    existing[type].correct += correct
    existing[type].total += total
  } else {
    records.push({
      date: today,
      vocabulary: { correct: 0, total: 0 },
      grammar: { correct: 0, total: 0 },
      reading: { correct: 0, total: 0 },
      [type]: { correct, total },
    })
  }
  localStorage.setItem(KEYS.studyRecords, JSON.stringify(records))
  updateStreak()
}

export function getStudyRecords(): StudyRecord[] {
  if (typeof window === "undefined") return []
  return JSON.parse(localStorage.getItem(KEYS.studyRecords) || "[]")
}

export function getTotalStats() {
  const records = getStudyRecords()
  const totals = { vocabulary: { correct: 0, total: 0 }, grammar: { correct: 0, total: 0 }, reading: { correct: 0, total: 0 } }
  for (const r of records) {
    for (const key of ["vocabulary", "grammar", "reading"] as const) {
      totals[key].correct += r[key].correct
      totals[key].total += r[key].total
    }
  }
  return totals
}

function updateStreak() {
  const today = new Date().toISOString().split("T")[0]
  const data: StreakData = JSON.parse(
    localStorage.getItem(KEYS.streak) || '{"lastStudyDate":"","currentStreak":0}'
  )
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0]

  if (data.lastStudyDate === today) return
  if (data.lastStudyDate === yesterday) {
    data.currentStreak += 1
  } else {
    data.currentStreak = 1
  }
  data.lastStudyDate = today
  localStorage.setItem(KEYS.streak, JSON.stringify(data))
}

export function getStreak(): number {
  if (typeof window === "undefined") return 0
  const data: StreakData = JSON.parse(
    localStorage.getItem(KEYS.streak) || '{"lastStudyDate":"","currentStreak":0}'
  )
  return data.currentStreak
}
