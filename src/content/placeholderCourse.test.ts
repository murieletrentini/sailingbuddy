import { describe, expect, it } from 'vitest'
import { placeholderCourse } from './placeholderCourse'

describe('placeholder course', () => {
  it('has four chapters of different sizes', () => {
    expect(placeholderCourse.chapters.map((c) => c.lessons.length)).toEqual([2, 5, 3, 6])
    expect(placeholderCourse.chapters[1].title).toBe('Kapitel 2')
    expect(placeholderCourse.chapters[1].lessons[2].id).toBe('2.3')
    expect(placeholderCourse.chapters[1].lessons[2].title).toBe('Lektion 2.3')
  })

  it('gives every lesson three questions with three answers and one right one', () => {
    for (const chapter of placeholderCourse.chapters) {
      for (const lesson of chapter.lessons) {
        expect(lesson.questions).toHaveLength(3)
        for (const q of lesson.questions) {
          expect(q.answers).toHaveLength(3)
          expect(q.answers[q.correct]).toBeDefined()
        }
      }
    }
  })

  it('labels the right answer, so the placeholders can be tested by hand', () => {
    const first = placeholderCourse.chapters[0].lessons[0].questions[0]
    expect(first.answers.filter((a) => a.endsWith('(richtig)'))).toEqual([first.answers[first.correct]])
  })

  it('keeps question ids unique', () => {
    const ids = placeholderCourse.chapters.flatMap((c) => c.lessons.flatMap((l) => l.questions.map((q) => q.id)))
    expect(new Set(ids).size).toBe(ids.length)
  })
})
