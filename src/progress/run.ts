import type { Day } from '../clock/appClock'
import type { Lesson, Step } from '../content/course'
import type { Judgement } from './judge'

/** One pass through a Lektion's questions: wrong ones go to the end until right. */
export interface QuestionRun {
  lessonId: string
  /** Question ids still to answer, the current one first. */
  queue: string[]
  /** Questions answered right so far. */
  answered: number
  /** Index of the Schritt shown; at or past the last one the Fragen run. Missing in runs saved before Schritte. */
  step?: number
  /** Exam points of the first attempt, per question id. Missing in runs saved before points existed. */
  points?: Record<string, number>
}

/** One Tagesportion of a Wiederholung. */
export interface ReviewRun {
  /** The day it was put together; a portion is not resumed on a later day. */
  day: Day
  /** All its Frage ids, in the order they are asked. */
  questions: string[]
  current: QuestionRun
}

/** A first run or Übungsdurchgang: the Schritte, then the Fragen. */
export function startRun(lesson: Lesson): QuestionRun {
  return { lessonId: lesson.id, queue: lesson.questions.map((q) => q.id), answered: 0, step: 0 }
}

/** The saved run if it belongs to this Lektion and all its Fragen still exist. */
export function resumableRun(lesson: Lesson, saved: QuestionRun | null): QuestionRun | null {
  if (saved?.lessonId !== lesson.id) return null
  return saved.queue.every((id) => lesson.questions.some((q) => q.id === id)) ? saved : null
}

/** Whether the current Frage is asked for the first time in this run. */
export const isFirstAttempt = (run: QuestionRun): boolean => run.points?.[run.queue[0]] === undefined

/** The Schritt to show now, or undefined once the Fragen run. */
export const currentStep = (run: QuestionRun, lesson: Lesson): Step | undefined =>
  run.step === undefined ? undefined : lesson.steps?.[run.step]

export const nextStep = (run: QuestionRun): QuestionRun => ({ ...run, step: (run.step ?? 0) + 1 })

/** The Schritt that teaches one of the misjudged Fakten: shown after a mistake in a Wiederholung. */
export const stepFor = (lesson: Lesson, factIds: string[]): Step | undefined => lesson.steps?.find((s) => s.factIds.some((f) => factIds.includes(f)))

export const currentQuestion = (run: QuestionRun): string | undefined => run.queue[0]

export const isDone = (run: QuestionRun) => run.queue.length === 0

/** Whether the run was left partway: past its first Schritt or first answer, with a Frage still to answer. */
export const isHalfFinished = (run: QuestionRun): boolean =>
  !isDone(run) && (run.step !== 0 || run.answered > 0 || run.points !== undefined)

/** Where the run stands, as its screens name it: «Schritt 2 von 7» or «Frage 3 von 8». */
export function positionOf(run: QuestionRun, lesson: Lesson): string {
  const step = currentStep(run, lesson)
  if (step) return `Schritt ${lesson.steps!.indexOf(step) + 1} von ${lesson.steps!.length}`
  return `Frage ${lesson.questions.findIndex((q) => q.id === currentQuestion(run)) + 1} von ${lesson.questions.length}`
}

/** Records an attempt: a Frage that is not fully right goes to the end; only its first attempt scores. */
export function answer(run: QuestionRun, { full, points }: Pick<Judgement, 'full' | 'points'>): QuestionRun {
  const [first, ...rest] = run.queue
  if (first === undefined) return run
  const scored = { ...run, points: { [first]: points, ...run.points } }
  return full ? { ...scored, queue: rest, answered: run.answered + 1 } : { ...scored, queue: [...rest, first] }
}

/** Points of the run so far, out of one per answer of each Frage asked. */
export function runPoints(run: QuestionRun, lesson: Lesson): { points: number; of: number } {
  const asked = lesson.questions.filter((q) => run.points?.[q.id] !== undefined)
  return {
    points: asked.reduce((sum, q) => sum + run.points![q.id], 0),
    of: asked.reduce((sum, q) => sum + q.answers.length, 0),
  }
}
