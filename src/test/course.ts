import type { Course, Lesson, Question } from '../content/course'

/** A Frage whose first answer is right; answer n is proved by the nth Fakt (the last one repeats). */
export function frage(id: string, ...factIds: string[]): Question {
  const fact = (i: number) => (factIds.length ? [factIds[Math.min(i, factIds.length - 1)]] : undefined)
  return { id, text: `Frage ${id}`, answers: [0, 1, 2].map((i) => ({ text: `${id} ${i + 1}`, right: i === 0, factIds: fact(i) })) }
}

export function lektion(id: string, questions: Question[], over: Partial<Lesson> = {}): Lesson {
  return { id, title: `Lektion ${id}`, questions, ...over }
}

/**
 * Three Lektionen in two Kapitel, and one without Fakten (a placeholder).
 * Fakt b is shared by 1.1 and 1.2; r1 is a Frage for Wiederholungen only.
 */
export const testCourse: Course = {
  chapters: [
    {
      id: '1',
      title: 'Kapitel 1',
      lessons: [
        lektion('1.1', [frage('q1', 'a'), frage('q2', 'b')], { reviewQuestions: [frage('r1', 'a')] }),
        lektion('1.2', [frage('q3', 'b', 'c'), frage('q4', 'd')]),
      ],
    },
    { id: '2', title: 'Kapitel 2', lessons: [lektion('2.1', [frage('q5', 'e')]), lektion('2.2', [frage('q6')])] },
  ],
}
