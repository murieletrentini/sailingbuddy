import type { Course } from './course.ts'

/**
 * Placeholder Route for the sea-chart feature. No exam content (ADR 0002):
 * real chapters replace this once the user's table of contents is in.
 */
const chapterSizes = [2, 5, 3, 6]

export const placeholderCourse: Course = {
  chapters: chapterSizes.map((size, c) => ({
    id: String(c + 1),
    title: `Kapitel ${c + 1}`,
    lessons: Array.from({ length: size }, (_, l) => {
      const id = `${c + 1}.${l + 1}`
      return {
        id,
        title: `Lektion ${id}`,
        questions: [1, 2, 3].map((n) => ({
          id: `${id}-${n}`,
          text: `Platzhalterfrage ${n} zu Lektion ${id}`,
          answers: ['Antwort A', 'Antwort B', 'Antwort C'],
          correct: (n + l) % 3,
        })),
      }
    }),
  })),
}
