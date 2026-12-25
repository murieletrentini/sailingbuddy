import type { Chapter, Course } from './course.ts'

/**
 * Placeholder Route for the sea-chart feature. No exam content (ADR 0002):
 * real chapters replace this once the user's table of contents is in.
 */
const chapterSizes = [2, 5, 3, 6]

/** The placeholder chapters, numbered from `first` so they can follow real Kapitel. */
export function placeholderChapters(first: number): Chapter[] {
  return chapterSizes.map((size, i) => {
    const n = first + i
    return {
      id: String(n),
      title: `Kapitel ${n}`,
      placeholder: true,
      lessons: Array.from({ length: size }, (_, l) => {
        const id = `${n}.${l + 1}`
        return {
          id,
          title: `Lektion ${id}`,
          questions: [1, 2, 3].map((q) => {
            // The second Frage has two right answers, the others one.
            const right = q === 2 ? [(q + l) % 3, (q + l + 1) % 3] : [(q + l) % 3]
            return {
              id: `${id}-${q}`,
              text: `Platzhalterfrage ${q} zu Lektion ${id}`,
              // The right answers are labelled, so the flows can be tested by hand.
              answers: ['A', 'B', 'C'].map((x, a) => ({ text: right.includes(a) ? `Antwort ${x} (richtig)` : `Antwort ${x}`, right: right.includes(a) })),
            }
          }),
        }
      }),
    }
  })
}

export const placeholderCourse: Course = { chapters: placeholderChapters(1) }
