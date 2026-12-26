/** Content shape: Kapitel → Lektion → Frage (see GLOSSARY.md). */

import type { Scene } from '../scene/scene.ts'
import type { SoundSignal } from '../sound/signal.ts'

/** Antwort: one option of a Frage, true or false on its own. */
export interface Answer {
  text: string
  right: boolean
  /** The Fakten that prove it true or false (ADR 0003, ADR 0004). */
  factIds?: string[]
  /** For a wrong answer: the Fakt it is confused with. */
  confusedWith?: string
}

export interface Question {
  id: string
  text: string
  /** Three, with one or two right. */
  answers: Answer[]
  /** The Prüfungsraster row it belongs to. */
  examRow?: string
  /** A still Szene shown with the question. */
  scene?: Scene
  /** A Schallzeichen the learner can play. */
  sound?: SoundSignal
}

/** The Fakten a Frage tests: those behind any of its answers. */
export const questionFactIds = (question: Question): string[] => [...new Set(question.answers.flatMap((a) => a.factIds ?? []))]

/** Every Frage of a Lektion, also those only for Wiederholungen. */
export const allQuestions = (lesson: Lesson): Question[] => [...lesson.questions, ...(lesson.reviewQuestions ?? [])]

/** The Fakten a Lektion tests in its own Fragen. */
export const lessonFactIds = (lesson: Lesson): string[] => [...new Set(lesson.questions.flatMap(questionFactIds))]

/** Schritt: one explanation step before a Lektion's Fragen. */
export interface Step {
  id: string
  text: string
  /** The Fakten this Schritt teaches. */
  factIds: string[]
  scene?: Scene
  /** A Schallzeichen the learner can play. */
  sound?: SoundSignal
}

export interface Lesson {
  /** Book-style number, e.g. '2.3'. */
  id: string
  title: string
  steps?: Step[]
  /** The Fragen of the Lektion itself; their Fakten are the Lektion's Fakten. */
  questions: Question[]
  /** Reworded Fragen that only appear in Wiederholungen. */
  reviewQuestions?: Question[]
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
