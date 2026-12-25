import type { Day } from '../clock/appClock'
import { allQuestions, questionFactIds, routeLessons, type Course, type Lesson, type Question } from '../content/course'
import { isDue, type Progress } from './progress'
import type { ReviewRun } from './run'

/** The most Fragen in one Tagesportion; chosen with docs/specs/multi-answer-fact-review/simulation.md. */
const PORTION = 10

const finishedLessons = (course: Course, progress: Progress) => routeLessons(course).filter((l) => progress.finished.includes(l.id))

/**
 * The Fragen of the next Tagesportion, in Route order. Goes through the
 * fällige Fakten, longest overdue first, and picks for each one not covered
 * yet the Frage shown longest ago.
 */
export function pickQuestions(course: Course, progress: Progress, today: Day, limit = PORTION): Question[] {
  const questions = finishedLessons(course, progress).flatMap(allQuestions)
  const due = Object.entries(progress.facts)
    .flatMap(([id, fact]) => (isDue(fact, today) ? [{ id, due: fact.due }] : []))
    .sort((a, b) => a.due.localeCompare(b.due))
  const reworded = new Set(finishedLessons(course, progress).flatMap((l) => l.reviewQuestions ?? []))
  const lastShown = (q: Question) => progress.shown[q.id] ?? ''
  // On a tie the reworded Frage wins: the others were already seen in the Lektion.
  const isStaler = (a: Question, b: Question) =>
    lastShown(a) < lastShown(b) || (lastShown(a) === lastShown(b) && reworded.has(a) && !reworded.has(b))

  const picked = new Set<Question>()
  const covered = new Set<string>()
  for (const { id } of due) {
    if (picked.size === limit) break
    if (covered.has(id)) continue
    const candidates = questions.filter((q) => questionFactIds(q).includes(id))
    if (candidates.length === 0) continue
    const question = candidates.reduce((oldest, q) => (isStaler(q, oldest) ? q : oldest))
    picked.add(question)
    for (const f of questionFactIds(question)) covered.add(f)
  }
  return questions.filter((q) => picked.has(q))
}

/** Puts together the next Tagesportion, or null when nothing is fällig. */
export function startPortion(course: Course, progress: Progress, today: Day): ReviewRun | null {
  const questions = pickQuestions(course, progress, today).map((q) => q.id)
  if (questions.length === 0) return null
  return { day: today, questions, current: { lessonId: '', queue: questions, answered: 0 } }
}

/** The saved portion if it can go on: from today, not through, and all its Fragen still exist. */
export function resumablePortion(course: Course, saved: ReviewRun | null, today: Day): ReviewRun | null {
  if (!saved || saved.day !== today || saved.current.queue.length === 0) return null
  const known = new Set(routeLessons(course).flatMap(allQuestions).map((q) => q.id))
  return saved.questions.every((id) => known.has(id)) ? saved : null
}

/** A portion as something to run through: its Fragen, and the Schritte to read again after a mistake. */
export function reviewLesson(course: Course, progress: Progress, portion: ReviewRun): Lesson {
  const lessons = finishedLessons(course, progress)
  const byId = new Map(lessons.flatMap(allQuestions).map((q) => [q.id, q]))
  return {
    id: '',
    title: 'Wiederholung',
    steps: lessons.flatMap((l) => l.steps ?? []),
    questions: portion.questions.flatMap((id) => byId.get(id) ?? []),
  }
}
