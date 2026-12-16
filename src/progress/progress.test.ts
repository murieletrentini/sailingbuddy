import { describe, expect, it } from 'vitest'
import type { Course } from '../content/course'
import {
  buoyState,
  dueLessons,
  emptyProgress,
  finishLesson,
  lastReachableChapter,
  nextLesson,
  recordReview,
  type Progress,
} from './progress'

const lesson = (id: string) => ({ id, title: `Lektion ${id}`, questions: [] })
const course: Course = {
  chapters: [
    { id: '1', title: 'Kapitel 1', lessons: [lesson('1.1'), lesson('1.2')] },
    { id: '2', title: 'Kapitel 2', lessons: [lesson('2.1')] },
  ],
}
const monday = '2026-12-14'

describe('unlocking in order', () => {
  it('opens only the first lesson at the start', () => {
    const p = emptyProgress()
    expect(nextLesson(course, p)?.id).toBe('1.1')
    expect(buoyState(course, p, '1.1', monday)).toBe('open')
    expect(buoyState(course, p, '1.2', monday)).toBe('locked')
    expect(buoyState(course, p, '2.1', monday)).toBe('locked')
  })

  it('opens the next lesson once one is finished', () => {
    const p = finishLesson(emptyProgress(), '1.1', monday)
    expect(buoyState(course, p, '1.1', monday)).toBe('finished')
    expect(buoyState(course, p, '1.2', monday)).toBe('open')
    expect(nextLesson(course, p)?.id).toBe('1.2')
  })

  it('has no next lesson at the end of the route', () => {
    let p = emptyProgress()
    for (const id of ['1.1', '1.2', '2.1']) p = finishLesson(p, id, monday)
    expect(nextLesson(course, p)).toBeUndefined()
  })
})

describe('reachable chapters', () => {
  it('reaches up to the chapter of the next lesson', () => {
    expect(lastReachableChapter(course, emptyProgress())).toBe(0)
    let p = finishLesson(emptyProgress(), '1.1', monday)
    p = finishLesson(p, '1.2', monday)
    expect(lastReachableChapter(course, p)).toBe(1)
  })

  it('reaches every chapter once the route is done', () => {
    let p = emptyProgress()
    for (const id of ['1.1', '1.2', '2.1']) p = finishLesson(p, id, monday)
    expect(lastReachableChapter(course, p)).toBe(1)
  })
})

describe('review rounds', () => {
  const finished = finishLesson(emptyProgress(), '1.1', monday)

  it('makes round 1 due on the next calendar day', () => {
    expect(dueLessons(course, finished, monday)).toEqual([])
    expect(dueLessons(course, finished, '2026-12-15')).toEqual(['1.1'])
    expect(buoyState(course, finished, '1.1', '2026-12-15')).toBe('due')
  })

  it('stays due when a day is skipped', () => {
    expect(dueLessons(course, finished, '2026-12-20')).toEqual(['1.1'])
  })

  it('moves through rounds after 1, 3 and 7 days, then is sicher', () => {
    let p: Progress = recordReview(finished, '1.1', '2026-12-15', false)
    expect(dueLessons(course, p, '2026-12-17')).toEqual([])
    expect(dueLessons(course, p, '2026-12-18')).toEqual(['1.1'])

    p = recordReview(p, '1.1', '2026-12-18', false)
    expect(dueLessons(course, p, '2026-12-24')).toEqual([])
    expect(dueLessons(course, p, '2026-12-25')).toEqual(['1.1'])

    p = recordReview(p, '1.1', '2026-12-25', false)
    expect(buoyState(course, p, '1.1', '2027-06-01')).toBe('sicher')
    expect(dueLessons(course, p, '2027-06-01')).toEqual([])
  })

  it('goes back to round 1 on a wrong answer', () => {
    let p = recordReview(finished, '1.1', '2026-12-15', false)
    p = recordReview(p, '1.1', '2026-12-18', true)
    expect(dueLessons(course, p, '2026-12-19')).toEqual(['1.1'])
    p = recordReview(p, '1.1', '2026-12-19', false)
    expect(dueLessons(course, p, '2026-12-22')).toEqual(['1.1'])
  })

  it('lists due lessons in route order', () => {
    let p = finishLesson(emptyProgress(), '2.1', monday)
    p = finishLesson(p, '1.1', monday)
    expect(dueLessons(course, p, '2026-12-15')).toEqual(['1.1', '2.1'])
  })

  it('does not change a lesson that is not finished', () => {
    const p = recordReview(emptyProgress(), '1.1', monday, false)
    expect(buoyState(course, p, '1.1', monday)).toBe('open')
  })
})
