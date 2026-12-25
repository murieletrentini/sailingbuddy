import type { Question } from '../content/course'

export interface Judgement {
  /** Exam points: one per answer judged right, none for a blank Frage (see exam-format-sources.md). */
  points: number
  /** Every answer judged right. */
  full: boolean
  /** Nothing ticked. */
  blank: boolean
  /** Fakten behind the wrongly ticked and the missed right answers. */
  misjudged: string[]
}

/** Compares the ticked answers (by index) with the key. */
export function judge(question: Question, ticked: number[]): Judgement {
  const wrong = question.answers.filter((a, i) => a.right !== ticked.includes(i))
  const blank = ticked.length === 0
  return {
    points: blank ? 0 : question.answers.length - wrong.length,
    full: !blank && wrong.length === 0,
    blank,
    misjudged: [...new Set(wrong.flatMap((a) => a.factIds ?? []))],
  }
}
