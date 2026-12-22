import { describe, expect, it } from 'vitest'
import type { Course, Lesson, Question } from '../../src/content/course.ts'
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

const question = (id: string, over: Partial<Question> = {}): Question => ({
  id,
  text: 'Wer weicht aus?',
  answers: ['Das Boot links', 'Das Boot rechts', 'Keines'],
  correct: 0,
  factIds: ['f.a'],
  examRow: 'r-vortritt',
  confusedWith: [null, 'f.b', 'f.b'],
  ...over,
})

const lesson = (questions: Question[], over: Partial<Lesson> = {}): Lesson => ({
  id: '1.1',
  title: 'Segelschiffe',
  steps: [{ id: 's1', text: 'Erklärung', factIds: ['f.a', 'f.b'] }],
  questions,
  ...over,
})

const course = (...lessons: Lesson[]): Course => ({ chapters: [{ id: '1', title: 'Fahrregeln', lessons }] })

const facts = [fact('f.a'), fact('f.b')]
const fullRow = [row('r-vortritt', 'finished', 1)]
const goodQuestions = [question('q1'), question('q2', { factIds: ['f.b'], confusedWith: [null, 'f.a', 'f.a'] }), question('q3')]

describe('content checks', () => {
  it('passes content that traces to verified Fakten and covers its finished rows', () => {
    expect(checkContent({ course: course(lesson(goodQuestions)), facts, rows: fullRow })).toEqual({ problems: [], gaps: [] })
  })

  it('reports a Schritt or Frage without Fakten, with unknown or unverified Fakten', () => {
    const unverified = [fact('f.a'), fact('f.b', { status: 'needs-info' })]
    const result = checkContent({
      course: course(
        lesson([...goodQuestions, question('q4', { factIds: [] }), question('q5', { factIds: ['f.x'] })], {
          steps: [{ id: 's1', text: 'Erklärung', factIds: [] }],
        }),
      ),
      facts: unverified,
      rows: fullRow,
    })
    expect(result.problems).toEqual([
      'Schritt s1 (Lektion 1.1) cites no Fakt',
      'Frage q2 cites Fakt f.b, which is not verified',
      'Frage q4 cites no Fakt',
      'Frage q5 cites unknown Fakt f.x',
    ])
  })

  it('reports a Frage without a known Prüfungsraster row, and wrong answers not tied to a Fakt', () => {
    const result = checkContent({
      course: course(lesson([...goodQuestions, question('q4', { examRow: 'r-nope' }), question('q5', { confusedWith: [null, 'f.b', null] })])),
      facts,
      rows: fullRow,
    })
    expect(result.problems).toEqual(['Frage q4 names unknown Prüfungsraster row r-nope', 'Frage q5: wrong answer 3 names no Fakt it is confused with'])
  })

  it('reports a Fakt without book page or BSV article', () => {
    const result = checkContent({
      course: course(lesson(goodQuestions)),
      facts: [fact('f.a'), fact('f.b', { source: { book: { ziffer: '419.7', page: 0, scan: '', reading: '' }, bsv: { art: '' } } })],
      rows: fullRow,
    })
    expect(result.problems).toEqual(['Fakt f.b has no book page', 'Fakt f.b has no BSV article'])
  })

  it('reports a verified Fakt that no Frage tests', () => {
    const result = checkContent({ course: course(lesson(goodQuestions)), facts: [...facts, fact('f.c')], rows: fullRow })
    expect(result.problems).toEqual(['Fakt f.c is not tested by any Frage'])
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
      chapters: [...course(lesson(goodQuestions)).chapters, { id: '2', title: 'Kapitel 2', placeholder: true, lessons: [lesson([question('p1', { factIds: [] })], { id: '2.1' })] }],
    }
    const result = checkContent({ course: withPlaceholder, facts, rows: [...fullRow, row('r-licht', 'open', 6.6)] })
    expect(result).toEqual({ problems: [], gaps: ['Row r-licht is open: 0 Fragen of at least 20'] })
  })
})
