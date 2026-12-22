/** Content shape: Kapitel → Lektion → Frage (see GLOSSARY.md). */

import type { Scene } from '../scene/scene.ts'

export interface Question {
  id: string
  text: string
  answers: string[]
  /** Index of the one right answer. */
  correct: number
  /** The Fakten this Frage tests (ADR 0003). */
  factIds?: string[]
  /** The Prüfungsraster row it belongs to. */
  examRow?: string
  /** Per answer: the Fakt a wrong answer is confused with; null for the right answer. */
  confusedWith?: (string | null)[]
  /** A still Szene shown with the question. */
  scene?: Scene
}

/** Schritt: one explanation step before a Lektion's Fragen. */
export interface Step {
  id: string
  text: string
  /** The Fakten this Schritt teaches. */
  factIds: string[]
  scene?: Scene
}

export interface Lesson {
  /** Book-style number, e.g. '2.3'. */
  id: string
  title: string
  steps?: Step[]
  questions: Question[]
}

export interface Chapter {
  id: string
  title: string
  lessons: Lesson[]
  /** Dummy content for testing the chart; exempt from the content checks. */
  placeholder?: boolean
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
