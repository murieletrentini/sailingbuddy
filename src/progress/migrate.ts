import type { Day } from '../clock/appClock'
import { lessonFactIds, routeLessons, type Course } from '../content/course'
import { emptyProgress, type FactProgress, type Progress, type Round } from './progress'

/** How progress was saved before ADR 0004: one schedule per Lektion id. */
export type LessonProgress = { round: Round; due: Day } | { sicher: true }

function isLessonProgress(value: unknown): value is LessonProgress {
  if (typeof value !== 'object' || value === null) return false
  if ('sicher' in value) return value.sicher === true
  return 'round' in value && [1, 2, 3].includes(value.round as number) && 'due' in value && /^\d{4}-\d\d-\d\d$/.test(String(value.due))
}

/** The more cautious of two schedules: the lowest Runde and the earliest day. */
function cautious(a: FactProgress, b: FactProgress): FactProgress {
  if ('sicher' in a) return b
  if ('sicher' in b) return a
  return { round: Math.min(a.round, b.round) as Round, due: a.due < b.due ? a.due : b.due }
}

/** Turns progress per Lektion into progress per Fakt: each finished Lektion hands its schedule to its Fakten. */
export function migrateLessonProgress(course: Course, saved: unknown): Progress {
  const progress = emptyProgress()
  if (typeof saved !== 'object' || saved === null) return progress
  const old = saved as Record<string, unknown>
  for (const lesson of routeLessons(course)) {
    const entry = old[lesson.id]
    if (!isLessonProgress(entry)) continue
    progress.finished.push(lesson.id)
    for (const id of lessonFactIds(lesson)) {
      const other = progress.facts[id]
      progress.facts[id] = other ? cautious(other, entry) : entry
    }
  }
  return progress
}
