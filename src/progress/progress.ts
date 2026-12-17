import { addDays, type Day } from '../clock/appClock'
import { chapterOf, routeLessons, type Course, type Lesson } from '../content/course'

/** Days until Runde 1, 2 and 3 are due, each counted from the previous step. */
const ROUND_GAPS = [1, 3, 7] as const

export type LessonProgress = { round: 1 | 2 | 3; due: Day } | { sicher: true }

/** Per Lektion id; a Lektion with an entry is abgeschlossen. */
export type Progress = Record<string, LessonProgress>

export type BuoyState = 'locked' | 'open' | 'finished' | 'due' | 'sicher'

export const emptyProgress = (): Progress => ({})

export function nextLesson(course: Course, progress: Progress): Lesson | undefined {
  return routeLessons(course).find((l) => !progress[l.id])
}

export function buoyState(course: Course, progress: Progress, lessonId: string, today: Day): BuoyState {
  const entry = progress[lessonId]
  if (!entry) return nextLesson(course, progress)?.id === lessonId ? 'open' : 'locked'
  if ('sicher' in entry) return 'sicher'
  return entry.due <= today ? 'due' : 'finished'
}

/** Fällige Lektionen in Route order. */
export function dueLessons(course: Course, progress: Progress, today: Day): string[] {
  return routeLessons(course)
    .map((l) => l.id)
    .filter((id) => buoyState(course, progress, id, today) === 'due')
}

/** Index of the last chapter the learner may look at on the Seekarte. */
export function lastReachableChapter(course: Course, progress: Progress): number {
  const next = nextLesson(course, progress)
  return next ? chapterOf(course, next.id) : course.chapters.length - 1
}

export function finishLesson(progress: Progress, lessonId: string, today: Day): Progress {
  if (progress[lessonId]) return progress
  return { ...progress, [lessonId]: { round: 1, due: addDays(today, ROUND_GAPS[0]) } }
}

/** Result of one Wiederholung: any wrong answer sends the Lektion back to Runde 1. */
export function recordReview(progress: Progress, lessonId: string, today: Day, hadWrong: boolean): Progress {
  const entry = progress[lessonId]
  if (!entry || 'sicher' in entry) return progress
  let next: LessonProgress
  if (hadWrong) next = { round: 1, due: addDays(today, ROUND_GAPS[0]) }
  else if (entry.round === 3) next = { sicher: true }
  else next = { round: (entry.round + 1) as 2 | 3, due: addDays(today, ROUND_GAPS[entry.round]) }
  return { ...progress, [lessonId]: next }
}
