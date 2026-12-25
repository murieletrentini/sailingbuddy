import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { addDays } from '../clock/appClock'
import type { Question } from '../content/course'
import { frage, testCourse as course } from '../test/course'
import { judge } from './judge'
import {
  buoyState,
  emptyProgress,
  finishLesson,
  lastReachableChapter,
  nextLesson,
  recordAnswer,
  startNewFacts,
  type FactProgress,
  type Progress,
} from './progress'

const monday = '2026-12-14'
const tuesday = '2026-12-15'
const finish = (...ids: string[]) => ids.reduce((p, id) => finishLesson(course, p, id, monday), emptyProgress())
const withFacts = (facts: Record<string, FactProgress>): Progress => ({ ...emptyProgress(), finished: ['1.1', '1.2'], facts })

/** Answers a Frage in a Wiederholung, first attempt; the right answer is the first one. */
const review = (p: Progress, q: Question, ticked: number[], today = monday, firstAttempt = true) =>
  recordAnswer(p, q, judge(q, ticked), today, { mayMoveUp: firstAttempt })

describe('unlocking in order', () => {
  it('opens only the first lesson at the start', () => {
    const p = emptyProgress()
    expect(nextLesson(course, p)?.id).toBe('1.1')
    expect(buoyState(course, p, '1.1', monday)).toBe('open')
    expect(buoyState(course, p, '1.2', monday)).toBe('locked')
  })

  it('opens the next lesson once one is finished', () => {
    const p = finish('1.1')
    expect(buoyState(course, p, '1.1', monday)).toBe('finished')
    expect(buoyState(course, p, '1.2', monday)).toBe('open')
  })

  it('has no next lesson at the end of the route, and every chapter is reachable', () => {
    expect(lastReachableChapter(course, emptyProgress())).toBe(0)
    expect(lastReachableChapter(course, finish('1.1', '1.2'))).toBe(1)
    const p = finish('1.1', '1.2', '2.1', '2.2')
    expect(nextLesson(course, p)).toBeUndefined()
    expect(lastReachableChapter(course, p)).toBe(1)
  })
})

describe('finishing a Lektion', () => {
  it('starts the Fakten its Fragen test in Runde 1, due the next day', () => {
    expect(finish('1.1').facts).toEqual({ a: { round: 1, due: tuesday }, b: { round: 1, due: tuesday } })
  })

  it('leaves Fakten that already have a schedule alone', () => {
    const p = finishLesson(course, { ...finish('1.1'), facts: { a: { sicher: true }, b: { round: 3, due: '2026-12-20' } } }, '1.2', monday)
    expect(p.facts.b).toEqual({ round: 3, due: '2026-12-20' })
    expect(p.facts.a).toEqual({ sicher: true })
    expect(p.facts.c).toEqual({ round: 1, due: tuesday })
  })

  it('changes nothing the second time', () => {
    expect(finishLesson(course, finish('1.1'), '1.1', '2026-12-20')).toEqual(finish('1.1'))
  })

  it('starts a Fakt that a finished Lektion tests only since an update', () => {
    const p = { ...finish('1.1'), facts: { a: { sicher: true } as const } }
    expect(startNewFacts(course, p, monday).facts).toEqual({ a: { sicher: true }, b: { round: 1, due: tuesday } })
    expect(startNewFacts(course, finish('1.1'), '2026-12-20')).toEqual(finish('1.1'))
  })
})

describe('answers in a Wiederholung', () => {
  const q = frage('q', 'a', 'b', 'c') // the right answer is proved by a, the wrong ones by b and c

  it('moves a due Fakt through the Runden after 1, 3 and 7 days, then it is sicher', () => {
    const only = frage('q', 'a')
    let p = withFacts({ a: { round: 1, due: monday } })
    p = review(p, only, [0], monday)
    expect(p.facts.a).toEqual({ round: 2, due: '2026-12-17' })
    p = review(p, only, [0], '2026-12-17')
    expect(p.facts.a).toEqual({ round: 3, due: '2026-12-24' })
    p = review(p, only, [0], '2026-12-24')
    expect(p.facts.a).toEqual({ sicher: true })
  })

  it('counts the next gap from the day of the answer, not from the missed due day', () => {
    const p = review(withFacts({ a: { round: 1, due: '2026-12-01' } }), frage('q', 'a'), [0], monday)
    expect(p.facts.a).toEqual({ round: 2, due: '2026-12-17' })
  })

  it('resets only the Fakt behind a wrong tick, even if it was sicher', () => {
    const p = review(withFacts({ a: { round: 2, due: monday }, b: { sicher: true }, c: { round: 2, due: monday } }), q, [0, 1])
    expect(p.facts).toEqual({ a: { round: 3, due: '2026-12-21' }, b: { round: 1, due: tuesday }, c: { round: 3, due: '2026-12-21' } })
  })

  it('resets the Fakt behind a missed right answer', () => {
    const p = review(withFacts({ a: { round: 3, due: monday }, b: { round: 1, due: monday }, c: { sicher: true } }), q, [1])
    expect(p.facts.a).toEqual({ round: 1, due: tuesday })
    expect(p.facts.b).toEqual({ round: 1, due: tuesday })
    expect(p.facts.c).toEqual({ sicher: true })
  })

  it('resets a Fakt judged right in one answer and wrong in another', () => {
    const p = review(withFacts({ a: { round: 2, due: monday } }), frage('q', 'a'), [0, 1])
    expect(p.facts.a).toEqual({ round: 1, due: tuesday })
  })

  it('does not move Fakten that are not due', () => {
    const facts = { a: { round: 2, due: tuesday }, b: { sicher: true }, c: { round: 1, due: '2026-12-30' } } as const
    expect(review(withFacts(facts), q, [0]).facts).toEqual(facts)
  })

  it('never counts a blank answer as knowing: missed Fakten fall, the others stay due', () => {
    const p = review(withFacts({ a: { round: 2, due: monday }, b: { round: 2, due: monday }, c: { sicher: true } }), q, [])
    expect(p.facts).toEqual({ a: { round: 1, due: tuesday }, b: { round: 2, due: monday }, c: { sicher: true } })
  })

  it('does not move a Fakt up at a later attempt, but a mistake there still counts', () => {
    const p = withFacts({ a: { round: 2, due: monday }, b: { round: 2, due: monday } })
    expect(review(p, q, [0], monday, false).facts).toEqual(p.facts)
    expect(review(p, q, [0, 1], monday, false).facts.b).toEqual({ round: 1, due: tuesday })
  })

  it('gives no schedule to a Fakt that no finished Lektion tests yet', () => {
    expect(review(withFacts({}), q, [1]).facts).toEqual({})
  })

  it('remembers the day a Frage was last shown', () => {
    expect(review(withFacts({}), q, [0], tuesday).shown).toEqual({ q: tuesday })
  })
})

describe('Boje', () => {
  const state = (facts: Record<string, FactProgress>, id = '1.1') => buoyState(course, withFacts(facts), id, monday)
  const later = { round: 1, due: tuesday } as const
  const due = { round: 2, due: monday } as const
  const sicher = { sicher: true } as const

  it('is due while one of its Fakten is', () => {
    expect(state({ a: later, b: due })).toBe('due')
    expect(state({ a: sicher, b: due })).toBe('due')
  })

  it('is sicher only when all its Fakten are', () => {
    expect(state({ a: sicher, b: sicher })).toBe('sicher')
    expect(state({ a: sicher, b: later })).toBe('finished')
  })

  it('is finished, never due or sicher, without Fakten', () => {
    expect(buoyState(course, finish('1.1', '1.2', '2.1', '2.2'), '2.2', '2027-12-14')).toBe('finished')
  })
})

describe('schedule, for any answers', () => {
  const facts = ['a', 'b', 'c', 'd'] as const
  const day = fc.integer({ min: -30, max: 30 }).map((n) => addDays(monday, n))
  const factProgress: fc.Arbitrary<FactProgress> = fc.oneof(
    fc.record({ round: fc.constantFrom(1 as const, 2 as const, 3 as const), due: day }),
    fc.constant({ sicher: true as const }),
  )
  const schedule = fc.record({ a: factProgress, b: factProgress, c: factProgress, d: factProgress }).map((f) => withFacts(f))
  const question = fc
    .tuple(fc.constantFrom([true, false, false], [false, true, true], [true, false, true]), fc.array(fc.constantFrom(...facts), { minLength: 3, maxLength: 3 }))
    .map(([key, ids]): Question => ({ id: 'q', text: '', answers: key.map((right, i) => ({ text: '', right, factIds: [ids[i]] })) }))
  const attempt = fc.record({ question, ticked: fc.subarray([0, 1, 2]), mayMoveUp: fc.boolean() })
  const apply = (p: Progress, a: { question: Question; ticked: number[]; mayMoveUp: boolean }) =>
    recordAnswer(p, a.question, judge(a.question, a.ticked), monday, { mayMoveUp: a.mayMoveUp })

  it('only ever sets gaps of 1, 3 or 7 days, and loses no Fakt', () => {
    fc.assert(
      fc.property(schedule, attempt, (p, a) => {
        const next = apply(p, a)
        expect(Object.keys(next.facts).sort()).toEqual([...facts])
        for (const f of facts) {
          const now = next.facts[f]
          if (now === p.facts[f] || 'sicher' in now) continue
          expect(now.due).toBe({ 1: tuesday, 2: '2026-12-17', 3: '2026-12-21' }[now.round])
        }
      }),
    )
  })

  it('ends every misjudged Fakt of a day in Runde 1 due tomorrow, in whatever order the answers came', () => {
    fc.assert(
      fc.property(
        schedule,
        fc.array(attempt, { minLength: 1, maxLength: 6 }).chain((as) => fc.tuple(fc.constant(as), fc.shuffledSubarray(as, { minLength: as.length }))),
        (p, [attempts, shuffled]) => {
          const wrong = new Set(attempts.flatMap((a) => a.question.answers.flatMap((x, i) => (x.right !== a.ticked.includes(i) && (x.right || a.ticked.length > 0) ? x.factIds! : []))))
          for (const order of [attempts, shuffled]) {
            const end = order.reduce(apply, p)
            for (const f of wrong) expect(end.facts[f]).toEqual({ round: 1, due: tuesday })
          }
          expect(shuffled.reduce(apply, p).facts).toEqual(attempts.reduce(apply, p).facts)
        },
      ),
    )
  })

  it('moves a Fakt up only if it was due, by one Runde, and never on a blank answer', () => {
    fc.assert(
      fc.property(schedule, attempt, (p, a) => {
        const next = apply(p, a)
        for (const f of facts) {
          const was = p.facts[f]
          const now = next.facts[f]
          const rank = (x: FactProgress) => ('sicher' in x ? 4 : x.round)
          if (rank(now) <= rank(was)) continue
          expect('due' in was && was.due <= monday).toBe(true)
          expect(rank(now)).toBe(rank(was) + 1)
          expect(a.mayMoveUp && a.ticked.length > 0).toBe(true)
        }
      }),
    )
  })
})
