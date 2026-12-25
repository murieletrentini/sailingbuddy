import { addDays, type Day } from '../clock/appClock'
import { chapterOf, findLesson, lessonFactIds, questionFactIds, routeLessons, type Course, type Lesson, type Question } from '../content/course'
import type { Judgement } from './judge'

export type Round = 1 | 2 | 3

/** Days until Runde 1, 2 and 3 are due, each counted from the previous step. */
const ROUND_GAPS: Record<Round, number> = { 1: 1, 2: 3, 3: 7 }

/** Where a Fakt stands in its Wiederholungen (ADR 0004). */
export type FactProgress = { round: Round; due: Day } | { sicher: true }

export interface Progress {
  /** Ids of the abgeschlossene Lektionen; they unlock the Route. */
  finished: string[]
  /** Per Fakt id; a Fakt has an entry once a finished Lektion tests it. */
  facts: Record<string, FactProgress>
  /** Per Frage id: the day it was last shown. */
  shown: Record<string, Day>
}

export type BuoyState = 'locked' | 'open' | 'finished' | 'due' | 'sicher'

export const emptyProgress = (): Progress => ({ finished: [], facts: {}, shown: {} })

const startRound = (round: Round, today: Day): FactProgress => ({ round, due: addDays(today, ROUND_GAPS[round]) })

export const isDue = (fact: FactProgress | undefined, today: Day): fact is { round: Round; due: Day } =>
  fact !== undefined && 'due' in fact && fact.due <= today

export function nextLesson(course: Course, progress: Progress): Lesson | undefined {
  return routeLessons(course).find((l) => !progress.finished.includes(l.id))
}

export function buoyState(course: Course, progress: Progress, lessonId: string, today: Day): BuoyState {
  if (!progress.finished.includes(lessonId)) return nextLesson(course, progress)?.id === lessonId ? 'open' : 'locked'
  const lesson = findLesson(course, lessonId)
  const facts = lesson ? lessonFactIds(lesson).map((id) => progress.facts[id]) : []
  if (facts.some((f) => isDue(f, today))) return 'due'
  return facts.length > 0 && facts.every((f) => f && 'sicher' in f) ? 'sicher' : 'finished'
}

/** Index of the last chapter the learner may look at on the Seekarte. */
export function lastReachableChapter(course: Course, progress: Progress): number {
  const next = nextLesson(course, progress)
  return next ? chapterOf(course, next.id) : course.chapters.length - 1
}

/** Starts Runde 1 for every Fakt a finished Lektion tests and that has no schedule yet. */
export function startNewFacts(course: Course, progress: Progress, today: Day): Progress {
  const started = routeLessons(course)
    .filter((l) => progress.finished.includes(l.id))
    .flatMap(lessonFactIds)
    .filter((id) => !progress.facts[id])
  if (started.length === 0) return progress
  return { ...progress, facts: { ...progress.facts, ...Object.fromEntries(started.map((id) => [id, startRound(1, today)])) } }
}

export function finishLesson(course: Course, progress: Progress, lessonId: string, today: Day): Progress {
  if (progress.finished.includes(lessonId)) return progress
  return startNewFacts(course, { ...progress, finished: [...progress.finished, lessonId] }, today)
}

/**
 * Records one answered Frage. Misjudged Fakten go back to Runde 1. The others
 * move up if they are due and `mayMoveUp` is set: only the first attempt in a
 * Wiederholung may do that, and a blank Frage never does. A reset Fakt is due
 * tomorrow, so nothing later that day can move it up again.
 */
export function recordAnswer(progress: Progress, question: Question, judgement: Judgement, today: Day, { mayMoveUp }: { mayMoveUp: boolean }): Progress {
  const facts = { ...progress.facts }
  for (const id of questionFactIds(question)) {
    const fact = facts[id]
    if (!fact) continue
    if (judgement.misjudged.includes(id)) facts[id] = startRound(1, today)
    else if (mayMoveUp && !judgement.blank && isDue(fact, today)) {
      facts[id] = fact.round === 3 ? { sicher: true } : startRound((fact.round + 1) as Round, today)
    }
  }
  return { ...progress, facts, shown: { ...progress.shown, [question.id]: today } }
}
