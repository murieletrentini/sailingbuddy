/** Content shape: Kapitel → Lektion → Frage (see GLOSSARY.md). */

export interface Question {
  id: string
  text: string
  answers: string[]
  /** Index of the one right answer. */
  correct: number
}

export interface Lesson {
  /** Book-style number, e.g. '2.3'. */
  id: string
  title: string
  questions: Question[]
}

export interface Chapter {
  id: string
  title: string
  lessons: Lesson[]
}

export interface Course {
  chapters: Chapter[]
}

/** Every Lektion in Route order. */
export function routeLessons(course: Course): Lesson[] {
  return course.chapters.flatMap((c) => c.lessons)
}

export function findLesson(course: Course, id: string): Lesson | undefined {
  return routeLessons(course).find((l) => l.id === id)
}

export function chapterOf(course: Course, lessonId: string): number {
  return course.chapters.findIndex((c) => c.lessons.some((l) => l.id === lessonId))
}
