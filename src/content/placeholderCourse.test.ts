import { describe, expect, it } from 'vitest'
import { placeholderCourse } from './placeholderCourse'

describe('placeholder course', () => {
  it('has four chapters of different sizes', () => {
    expect(placeholderCourse.chapters.map((c) => c.lessons.length)).toEqual([2, 5, 3, 6])
    expect(placeholderCourse.chapters[1].title).toBe('Kapitel 2')
    expect(placeholderCourse.chapters[1].lessons[2].id).toBe('2.3')
    expect(placeholderCourse.chapters[1].lessons[2].title).toBe('Lektion 2.3')
  })

  it('gives every lesson three questions with three answers, one or two of them right', () => {
    for (const chapter of placeholderCourse.chapters) {
      for (const lesson of chapter.lessons) {
        expect(lesson.questions).toHaveLength(3)
        for (const q of lesson.questions) {
          expect(q.answers).toHaveLength(3)
          expect([1, 2]).toContain(q.answers.filter((a) => a.right).length)
        }
      }
    }
  })

  it('labels the right answers, so the placeholders can be tested by hand', () => {
    const [one, two] = placeholderCourse.chapters[0].lessons[0].questions
    expect(one.answers.map((a) => a.text)).toEqual(['Antwort A', 'Antwort B (richtig)', 'Antwort C'])
    expect(two.answers.filter((a) => a.text.endsWith('(richtig)'))).toEqual(two.answers.filter((a) => a.right))
    expect(two.answers.filter((a) => a.right)).toHaveLength(2)
  })

  it('keeps question ids unique', () => {
    const ids = placeholderCourse.chapters.flatMap((c) => c.lessons.flatMap((l) => l.questions.map((q) => q.id)))
    expect(new Set(ids).size).toBe(ids.length)
  })
})
