import type { Lesson } from '../content/course'

/** One pass through a Lektion's questions: wrong ones go to the end until right. */
export interface QuestionRun {
  lessonId: string
  /** Question ids still to answer, the current one first. */
  queue: string[]
  /** Questions answered right so far. */
  answered: number
  hadWrong: boolean
}

/** A Wiederholung run through every fällige Lektion, current one first. */
export interface ReviewRun {
  lessons: string[]
  current: QuestionRun
}

export function startRun(lesson: Lesson): QuestionRun {
  return { lessonId: lesson.id, queue: lesson.questions.map((q) => q.id), answered: 0, hadWrong: false }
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
