import { describe, expect, it } from 'vitest'
import type { Answer, Course, Lesson, Question } from '../../src/content/course.ts'
import type { WeightedExamRow } from '../../src/content/examPlan.ts'
import type { Fact } from '../../src/content/facts/fact.ts'
import { checkContent } from './checks.ts'

const fact = (id: string, over: Partial<Fact> = {}): Fact => ({
  id,
  claim: 'A claim in our own words.',
  category: 'both',
  source: { book: { ziffer: '419.7', page: 62, scan: 'r-012', reading: 'clear' }, bsv: { art: '47' } },
  check: { result: 'match' },
  status: 'verified',
  ...over,
})

const row = (id: string, status: 'open' | 'finished', expectedQuestions: number): WeightedExamRow => ({
  id,
  title: id,
  ziffern: [],
  objectives: [],
  status,
  pages: 1,
  weight: 1,
  expectedQuestions,
})

const right = (...factIds: string[]): Answer => ({ text: 'Das Boot links', right: true, factIds })
const wrong = (confusedWith: string | undefined, ...factIds: string[]): Answer => ({ text: 'Das Boot rechts', right: false, confusedWith, factIds })

const question = (id: string, over: Partial<Question> = {}): Question => ({
  id,
  text: 'Wer weicht aus?',
  answers: [right('f.a'), wrong('f.b', 'f.a'), wrong('f.b', 'f.a')],
  examRow: 'r-vortritt',
  ...over,
})

const lesson = (questions: Question[], over: Partial<Lesson> = {}): Lesson => ({
  id: '1.1',
  title: 'Segelschiffe',
  reviewQuestions: goodReviewQuestions,
  steps: [{ id: 's1', text: 'Erklärung', factIds: ['f.a', 'f.b'] }],
  questions,
  ...over,
})

const course = (...lessons: Lesson[]): Course => ({ chapters: [{ id: '1', title: 'Fahrregeln', lessons }] })

const goodReviewQuestions = [question('w1'), question('w2', { answers: [right('f.b'), wrong('f.a', 'f.b'), wrong('f.a', 'f.b')] })]
const facts = [fact('f.a'), fact('f.b')]
const fullRow = [row('r-vortritt', 'finished', 1)]
const goodQuestions = [question('q1'), question('q2', { answers: [right('f.b'), right('f.b'), wrong('f.a', 'f.b')] }), question('q3')]

describe('content checks', () => {
  it('passes content that traces to verified Fakten and covers its finished rows', () => {
    expect(checkContent({ course: course(lesson(goodQuestions)), facts, rows: fullRow })).toEqual({ problems: [], gaps: [] })
  })

  it('reports a Schritt or answer without Fakten, with unknown or unverified Fakten', () => {
    const unverified = [fact('f.a'), fact('f.b', { status: 'needs-info' })]
    const result = checkContent({
      course: course(
        lesson([...goodQuestions, question('q4', { answers: [right('f.a'), wrong('f.b'), wrong('f.b', 'f.a')] }), question('q5', { answers: [right('f.x'), wrong('f.b', 'f.a'), wrong('f.b', 'f.a')] })], {
          steps: [{ id: 's1', text: 'Erklärung', factIds: [] }, { id: 's2', text: 'Erklärung', factIds: ['f.a', 'f.b'] }],
          reviewQuestions: [question('w1')],
        }),
      ),
      facts: unverified,
      rows: fullRow,
    })
    expect(result.problems).toEqual([
      'Schritt s1 (Lektion 1.1) cites no Fakt',
      'Schritt s2 (Lektion 1.1) cites Fakt f.b, which is not verified',
      'Frage q2 answer 1 cites Fakt f.b, which is not verified',
      'Frage q2 answer 2 cites Fakt f.b, which is not verified',
      'Frage q2 answer 3 cites Fakt f.b, which is not verified',
      'Frage q4 answer 2 cites no Fakt',
      'Frage q5 answer 1 cites unknown Fakt f.x',
    ])
  })

  it('reports a Frage without a known Prüfungsraster row, and wrong answers not tied to a Fakt', () => {
    const result = checkContent({
      course: course(lesson([...goodQuestions, question('q4', { examRow: 'r-nope' }), question('q5', { answers: [right('f.a'), wrong('f.b', 'f.a'), wrong(undefined, 'f.a')] })])),
      facts,
      rows: fullRow,
    })
    expect(result.problems).toEqual(['Frage q4 names unknown Prüfungsraster row r-nope', 'Frage q5: wrong answer 3 names no Fakt it is confused with'])
  })

  it('reports a Frage without three answers, or with none or all of them right', () => {
    const result = checkContent({
      course: course(
        lesson([
          ...goodQuestions,
          question('q4', { answers: [right('f.a'), wrong('f.b', 'f.a')] }),
          question('q5', { answers: [wrong('f.b', 'f.a'), wrong('f.b', 'f.a'), wrong('f.b', 'f.a')] }),
          question('q6', { answers: [right('f.a'), right('f.a'), right('f.a')] }),
        ]),
      ),
      facts,
      rows: fullRow,
    })
    expect(result.problems).toEqual(['Frage q4 has 2 answers, needs 3', 'Frage q5 has 0 right answers, needs 1 or 2', 'Frage q6 has 3 right answers, needs 1 or 2'])
  })

  it('asks for no Frage about a Fakt that is recorded but not taught, and lets nothing cite it', () => {
    const recorded = [...facts, fact('f.c', { notTaught: 'Concerns professionals only.' })]
    expect(checkContent({ course: course(lesson(goodQuestions)), facts: recorded, rows: fullRow }).problems).toEqual([])
    const citing = question('q4', { answers: [right('f.a'), wrong('f.c', 'f.a'), wrong('f.b', 'f.c')] })
    expect(checkContent({ course: course(lesson([...goodQuestions, citing], { steps: [{ id: 's1', text: 'Erklärung', factIds: ['f.a', 'f.b', 'f.c'] }] })), facts: recorded, rows: fullRow }).problems).toEqual([
      'Schritt s1 (Lektion 1.1) cites Fakt f.c, which is not taught',
      'Frage q4: wrong answer 2 is confused with Fakt f.c, which is not taught',
      'Frage q4 answer 3 cites Fakt f.c, which is not taught',
    ])
  })

  it('checks Fragen for Wiederholungen too', () => {
    const result = checkContent({ course: course(lesson(goodQuestions, { reviewQuestions: [...goodReviewQuestions, question('w3', { answers: [right('f.x'), wrong('f.b', 'f.a'), wrong('f.b', 'f.a')] })] })), facts, rows: fullRow })
    expect(result.problems).toEqual(['Frage w3 answer 1 cites unknown Fakt f.x'])
  })

  it('reports a Fakt without book page or BSV article', () => {
    const result = checkContent({
      course: course(lesson(goodQuestions)),
      facts: [fact('f.a'), fact('f.b', { source: { book: { ziffer: '419.7', page: 0, scan: '', reading: '' }, bsv: { art: '' } } })],
      rows: fullRow,
    })
    expect(result.problems).toEqual(['Fakt f.b has no book page', 'Fakt f.b has no BSV article'])
  })

  it('reports a verified Fakt without a Frage in a Lektion or without a reworded one for Wiederholungen', () => {
    const nowhere = checkContent({ course: course(lesson(goodQuestions)), facts: [...facts, fact('f.c')], rows: fullRow })
    expect(nowhere.problems).toEqual(['Fakt f.c is not tested by any Frage of a Lektion', 'Fakt f.c has no Frage for Wiederholungen'])
    const once = checkContent({ course: course(lesson(goodQuestions, { reviewQuestions: [question('w1')] })), facts, rows: fullRow })
    expect(once.problems).toEqual(['Fakt f.b has no Frage for Wiederholungen'])
  })

  it('reports a Frage that needs a Fakt taught only in a later Lektion', () => {
    const later = lesson([question('q9')], { id: '1.2', reviewQuestions: [] })
    const first = lesson(goodQuestions, { steps: [{ id: 's1', text: 'Erklärung', factIds: ['f.a'] }] })
    const result = checkContent({ course: course(first, { ...later, steps: [{ id: 's2', text: 'Erklärung', factIds: ['f.b'] }] }), facts, rows: fullRow })
    expect(result.problems).toEqual(['Frage q2 needs Fakt f.b, which Lektion 1.1 or an earlier one does not teach', 'Frage w2 needs Fakt f.b, which Lektion 1.1 or an earlier one does not teach'])
  })

  it('reports a Frage that relies on a Fakt with an exception for a lake and does not name the lake', () => {
    const excepted = [fact('f.a', { except: ['Bodensee: see Ziff. 902.5', 'f.b'] }), fact('f.b')]
    const named = (q: Question): Question => ({ ...q, text: `Ausserhalb des Bodensees: ${q.text}` })
    const reviewQuestions = goodReviewQuestions.map(named)
    expect(checkContent({ course: course(lesson(goodQuestions.map(named), { reviewQuestions })), facts: excepted, rows: fullRow }).problems).toEqual([])
    const result = checkContent({ course: course(lesson([goodQuestions[0], ...goodQuestions.slice(1).map(named)], { reviewQuestions })), facts: excepted, rows: fullRow })
    expect(result.problems).toEqual(['Frage q1 relies on Fakt f.a but does not name the exception for the Bodensee'])
  })

  it('needs at least 3 Fragen, or 3 times the expected exam questions, for a finished row', () => {
    const result = checkContent({ course: course(lesson(goodQuestions)), facts, rows: [row('r-vortritt', 'finished', 1.4)] })
    expect(result.problems).toEqual(['Row r-vortritt has 3 Fragen, needs at least 5'])
  })

  it('reports a finished row without any Lektion', () => {
    const result = checkContent({ course: course(lesson(goodQuestions)), facts, rows: [...fullRow, row('r-licht', 'finished', 0.5)] })
    expect(result.problems).toEqual(['Row r-licht has no Lektion', 'Row r-licht has 0 Fragen, needs at least 3'])
  })

  it('lists open rows as gaps without failing, and skips placeholder chapters', () => {
    const withPlaceholder: Course = {
      chapters: [...course(lesson(goodQuestions)).chapters, { id: '2', title: 'Kapitel 2', placeholder: true, lessons: [lesson([question('p1', { answers: [right(), wrong(undefined), wrong(undefined)] })], { id: '2.1' })] }],
    }
    const result = checkContent({ course: withPlaceholder, facts, rows: [...fullRow, row('r-licht', 'open', 6.6)] })
    expect(result).toEqual({ problems: [], gaps: ['Row r-licht is open: 0 Fragen of at least 20'] })
  })
})
