import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { addDays } from '../clock/appClock'
import { lessonFactIds, routeLessons, type Course } from '../content/course'
import { course as appCourse } from '../content/course.data'
import { frage, lektion, testCourse as course } from '../test/course'
import { migrateLessonProgress, type LessonProgress } from './migrate'

const monday = '2026-12-14'

describe('progress saved per Lektion', () => {
  it('hands the Runde and due day of a Lektion to its Fakten', () => {
    expect(migrateLessonProgress(course, { '1.1': { round: 2, due: monday } })).toEqual({
      finished: ['1.1'],
      facts: { a: { round: 2, due: monday }, b: { round: 2, due: monday } },
      shown: {},
    })
  })

  it('gives a shared Fakt the lowest Runde and the earliest day', () => {
    const p = migrateLessonProgress(course, { '1.1': { round: 3, due: monday }, '1.2': { round: 1, due: '2026-12-20' } })
    expect(p.facts.b).toEqual({ round: 1, due: monday })
    expect(p.facts.a).toEqual({ round: 3, due: monday })
  })

  it('makes a shared Fakt sicher only if all its Lektionen were', () => {
    const due = { round: 1, due: monday } as const
    const sicher = { sicher: true } as const
    expect(migrateLessonProgress(course, { '1.1': sicher, '1.2': due }).facts).toMatchObject({ a: sicher, b: due })
    expect(migrateLessonProgress(course, { '1.1': sicher, '1.2': sicher }).facts.b).toEqual(sicher)
  })

  it('keeps a placeholder Lektion finished, without a schedule', () => {
    expect(migrateLessonProgress(course, { '2.2': { round: 1, due: monday } })).toEqual({ finished: ['2.2'], facts: {}, shown: {} })
  })

  it('counts unreadable data as no progress', () => {
    for (const broken of [null, 'x', 3, [], { '1.1': null }, { '1.1': { round: 9, due: monday } }, { '1.1': { round: 1 } }]) {
      expect(migrateLessonProgress(course, broken).facts).toEqual({})
    }
  })
})

describe('migration, for any course and any saved progress', () => {
  const entry: fc.Arbitrary<LessonProgress> = fc.oneof(
    fc.record({ round: fc.constantFrom(1 as const, 2 as const, 3 as const), due: fc.integer({ min: -400, max: 400 }).map((n) => addDays(monday, n)) }),
    fc.constant({ sicher: true as const }),
  )
  /** Lektionen that share Fakten in arbitrary ways, some without any. */
  const anyCourse = fc
    .array(fc.uniqueArray(fc.constantFrom('a', 'b', 'c', 'd', 'e'), { maxLength: 4 }), { minLength: 1, maxLength: 6 })
    .map((facts): Course => ({ chapters: [{ id: '1', title: '', lessons: facts.map((ids, i) => lektion(`1.${i + 1}`, [frage(`q${i}`, ...ids)])) }] }))
  const saved = fc.oneof(anyCourse, fc.constant(appCourse)).chain((c) =>
    fc.record(Object.fromEntries(routeLessons(c).map((l) => [l.id, entry])), { requiredKeys: [] }).map((old) => ({ c, old: old as Record<string, LessonProgress> })),
  )

  it('loses no Fakt and no finished Lektion, and makes no Fakt due later than any of its Lektionen', () => {
    fc.assert(
      fc.property(saved, ({ c, old }) => {
        const p = migrateLessonProgress(c, old)
        expect([...p.finished].sort()).toEqual(Object.keys(old).sort())
        const tested = new Set<string>()
        for (const l of routeLessons(c)) {
          const was = old[l.id]
          if (!was) continue
          // Every Fakt of the test courses that this Lektion's answers name
          for (const id of l.questions.flatMap((q) => q.answers.flatMap((a) => a.factIds ?? []))) {
            tested.add(id)
            const now = p.facts[id]
            expect(now).toBeDefined()
            if ('sicher' in was) continue
            expect('due' in now && now.due <= was.due).toBe(true)
            expect('round' in now && now.round <= was.round).toBe(true)
          }
        }
        expect(Object.keys(p.facts).sort()).toEqual([...tested].sort())
      }),
    )
  })

  it('invents no mistake: a Fakt is sicher when all its finished Lektionen were', () => {
    fc.assert(
      fc.property(saved, ({ c, old }) => {
        const p = migrateLessonProgress(c, old)
        for (const id of Object.keys(p.facts)) {
          const lessons = routeLessons(c).filter((l) => old[l.id] && lessonFactIds(l).includes(id))
          expect('sicher' in p.facts[id]).toBe(lessons.every((l) => 'sicher' in old[l.id]))
        }
      }),
    )
  })
})
