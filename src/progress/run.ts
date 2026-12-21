import type { Lesson, Step } from '../content/course'

/** One pass through a Lektion's questions: wrong ones go to the end until right. */
export interface QuestionRun {
  lessonId: string
  /** Question ids still to answer, the current one first. */
  queue: string[]
  /** Questions answered right so far. */
  answered: number
  hadWrong: boolean
  /** Index of the Schritt shown; at or past the last one the Fragen run. Missing in runs saved before Schritte. */
  step?: number
}

/** A Wiederholung run through every fällige Lektion, current one first. */
export interface ReviewRun {
  lessons: string[]
  current: QuestionRun
}

/** A first run or Übungsdurchgang: the Schritte, then the Fragen. */
export function startRun(lesson: Lesson): QuestionRun {
  return { lessonId: lesson.id, queue: lesson.questions.map((q) => q.id), answered: 0, hadWrong: false, step: 0 }
}

/** A Wiederholung: the Fragen only. */
export function startReview(lesson: Lesson): QuestionRun {
  return { ...startRun(lesson), step: lesson.steps?.length ?? 0 }
}

/** The Schritt to show now, or undefined once the Fragen run. */
export const currentStep = (run: QuestionRun, lesson: Lesson): Step | undefined =>
  run.step === undefined ? undefined : lesson.steps?.[run.step]

export const nextStep = (run: QuestionRun): QuestionRun => ({ ...run, step: (run.step ?? 0) + 1 })

/** The Schritt that teaches a Fakt the Frage tests: shown after a wrong answer in a Wiederholung. */
export function stepFor(lesson: Lesson, questionId: string): Step | undefined {
  const facts = lesson.questions.find((q) => q.id === questionId)?.factIds ?? []
  return lesson.steps?.find((s) => s.factIds.some((f) => facts.includes(f)))
}

export const currentQuestion = (run: QuestionRun): string | undefined => run.queue[0]

export const isDone = (run: QuestionRun) => run.queue.length === 0

export function answer(run: QuestionRun, correct: boolean): QuestionRun {
  const [first, ...rest] = run.queue
  if (first === undefined) return run
  return correct
    ? { ...run, queue: rest, answered: run.answered + 1 }
    : { ...run, queue: [...rest, first], hadWrong: true }
}
