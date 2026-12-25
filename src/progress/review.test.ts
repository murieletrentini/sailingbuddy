import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { addDays, type Day } from '../clock/appClock'
import { allQuestions, questionFactIds, routeLessons, type Course } from '../content/course'
import { frage, lektion, testCourse as course } from '../test/course'
import { emptyProgress, isDue, type FactProgress, type Progress } from './progress'
import { pickQuestions, resumablePortion, reviewLesson, startPortion } from './review'
import { answer } from './run'

const monday = '2026-12-14'
const due = (day: Day = monday): FactProgress => ({ round: 1, due: day })
const progress = (over: Partial<Progress>): Progress => ({ ...emptyProgress(), finished: ['1.1', '1.2'], ...over })
const ids = (p: Progress, c: Course = course) => pickQuestions(c, p, monday).map((q) => q.id)

describe('picking the Fragen of a Tagesportion', () => {
  it('asks nothing when no Fakt is due', () => {
    expect(ids(progress({ facts: { a: due('2026-12-15'), b: { sicher: true } } }))).toEqual([])
  })

  it('asks one Frage per due Fakt, in Route order', () => {
    expect(ids(progress({ facts: { d: due('2026-12-01'), b: due() } }))).toEqual(['q2', 'q4'])
  })

  it('does not ask twice when one Frage covers two due Fakten', () => {
    // q3 tests b and c; b is longest overdue and its own Frage q2 was shown more recently
    expect(ids(progress({ facts: { b: due('2026-12-01'), c: due() }, shown: { q2: '2026-12-10' } }))).toEqual(['q3'])
  })

  it('picks the Frage shown longest ago, and one never shown before all others', () => {
    const facts = { a: due() }
    expect(ids(progress({ facts, shown: { q1: '2026-12-13' } }))).toEqual(['r1'])
    expect(ids(progress({ facts, shown: { q1: '2026-12-10', r1: '2026-12-12' } }))).toEqual(['q1'])
  })

  it('prefers the reworded Frage when neither has a day, as in progress from the older version', () => {
    // The Fragen of a finished Lektion were seen in it, even if no day was saved
    expect(ids(progress({ facts: { a: due() } }))).toEqual(['r1'])
  })

  it('takes Fragen from finished Lektionen only', () => {
    expect(ids(progress({ finished: ['1.1'], facts: { b: due(), c: due() } }))).toEqual(['q2'])
  })

  it('ignores a Fakt that no Frage tests any more', () => {
    expect(ids(progress({ facts: { gone: due(), d: due() } }))).toEqual(['q4'])
  })

  it('stops at 10 Fragen, longest overdue first', () => {
    const many: Course = { chapters: [{ id: '1', title: '', lessons: [lektion('1.1', Array.from({ length: 14 }, (_, i) => frage(`q${i}`, `f${i}`)))] }] }
    // f13 is overdue longest, f0 shortest
    const facts = Object.fromEntries(Array.from({ length: 14 }, (_, i) => [`f${i}`, due(addDays(monday, -i))]))
    expect(ids(progress({ finished: ['1.1'], facts }), many)).toEqual(['q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10', 'q11', 'q12', 'q13'])
  })

  it('holds for any course and progress', () => {
    const names = Array.from({ length: 16 }, (_, i) => `f${i}`)
    const day = fc.integer({ min: -20, max: 20 }).map((n) => addDays(monday, n))
    const lessons = fc.array(fc.array(fc.uniqueArray(fc.constantFrom(...names), { minLength: 1, maxLength: 3 }), { minLength: 1, maxLength: 8 }), { minLength: 1, maxLength: 4 })
    const anyCourse = lessons.map((ls): Course => ({ chapters: [{ id: '1', title: '', lessons: ls.map((qs, l) => lektion(`1.${l}`, qs.map((f, q) => frage(`${l}-${q}`, ...f)))) }] }))
    const facts = fc.dictionary(fc.constantFrom(...names), fc.oneof({ weight: 4, arbitrary: day.map((d) => due(d)) }, { weight: 1, arbitrary: fc.constant<FactProgress>({ sicher: true }) }), { maxKeys: 16 })
    fc.assert(
      fc.property(anyCourse, facts, fc.integer({ min: 1, max: 4 }), (c, f, done) => {
        const finished = routeLessons(c).slice(0, done)
        const picked = pickQuestions(c, { finished: finished.map((l) => l.id), facts: f, shown: {} }, monday)
        const asked = finished.flatMap(allQuestions)
        const testable = new Set(asked.flatMap(questionFactIds))
        const dueDay = (id: string) => (f[id] as { due: Day }).due
        const covered = new Set(picked.flatMap(questionFactIds))
        const left = Object.keys(f).filter((id) => isDue(f[id], monday) && testable.has(id) && !covered.has(id))

        expect(picked.length).toBeLessThanOrEqual(10)
        expect(new Set(picked).size).toBe(picked.length)
        expect(picked).toEqual(asked.filter((q) => picked.includes(q)))
        if (left.length > 0) expect(picked).toHaveLength(10)
        for (const q of picked) {
          const longest = questionFactIds(q).filter((id) => isDue(f[id], monday)).map(dueDay).sort()[0]
          expect(longest).toBeDefined()
          for (const id of left) expect(longest <= dueDay(id)).toBe(true)
        }
      }),
    )
  })
})

describe('a Tagesportion', () => {
  const p = progress({ facts: { b: due(), d: due() } })

  it('is empty-handed when nothing is due', () => {
    expect(startPortion(course, progress({}), monday)).toBeNull()
  })

  it('is resumed on the same day with the Fragen it started with', () => {
    const portion = startPortion(course, p, monday)!
    expect(portion).toMatchObject({ day: monday, questions: ['q2', 'q4'], current: { queue: ['q2', 'q4'] } })
    const half = { ...portion, current: answer(portion.current, { full: false, points: 1 }) }
    expect(resumablePortion(course, half, monday)).toBe(half)
  })

  it('is not resumed on a later day, when through, or when a Frage no longer exists', () => {
    const portion = startPortion(course, p, monday)!
    expect(resumablePortion(course, portion, '2026-12-15')).toBeNull()
    expect(resumablePortion(course, { ...portion, current: { ...portion.current, queue: [] } }, monday)).toBeNull()
    expect(resumablePortion(course, { ...portion, questions: ['q1', 'gone'] }, monday)).toBeNull()
    expect(resumablePortion(course, null, monday)).toBeNull()
  })

  it('brings the Schritte of the finished Lektionen, to read again after a mistake', () => {
    const withSteps: Course = {
      chapters: [{ id: '1', title: '', lessons: ['1.1', '1.2', '1.3'].map((id) => lektion(id, [frage(`q${id}`, `f${id}`)], { steps: [{ id: `s${id}`, text: id, factIds: [`f${id}`] }] })) }],
    }
    const lesson = reviewLesson(withSteps, progress({}), { day: monday, questions: ['q1.2'], current: { lessonId: '', queue: ['q1.2'], answered: 0 } })
    expect(lesson.questions.map((q) => q.id)).toEqual(['q1.2'])
    expect(lesson.steps?.map((s) => s.id)).toEqual(['s1.1', 's1.2'])
  })
})
