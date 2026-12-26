import { describe, expect, it } from 'vitest'
import { answer, currentQuestion, currentStep, isDone, isHalfFinished, nextStep, positionOf, resumableRun, runPoints, startRun, stepFor } from './run'

const answers = (...factIds: string[]) => ['x', 'y', 'z'].map((text, i) => ({ text, right: i === 0, factIds }))
/** What a Frage scored: 3 is fully right. */
const scored = (points: number) => ({ points, full: points === 3 })
const right = scored(3)
const wrong = scored(1)

const lesson = {
  id: '1.1',
  title: 'Lektion 1.1',
  questions: ['a', 'b', 'c'].map((id) => ({ id, text: id, answers: answers() })),
}

describe('question run', () => {
  it('asks the questions in order and is done when all are right', () => {
    let run = startRun(lesson)
    expect(currentQuestion(run)).toBe('a')
    run = answer(run, right)
    run = answer(run, right)
    expect(currentQuestion(run)).toBe('c')
    run = answer(run, right)
    expect(isDone(run)).toBe(true)
  })

  it('queues a wrong question again at the end until it is right', () => {
    let run = startRun(lesson)
    run = answer(run, wrong)
    expect(run.queue).toEqual(['b', 'c', 'a'])
    run = answer(answer(run, right), right)
    expect(currentQuestion(run)).toBe('a')
    run = answer(run, wrong)
    expect(isDone(run)).toBe(false)
    run = answer(run, right)
    expect(isDone(run)).toBe(true)
  })

  it('counts progress for the bar', () => {
    let run = startRun(lesson)
    expect(run.answered).toBe(0)
    run = answer(run, wrong)
    run = answer(run, right)
    expect(run.answered).toBe(1)
    expect(run.queue.length + run.answered).toBe(3)
  })
})

const withSteps = {
  ...lesson,
  steps: [
    { id: 's1', text: 'Erster Schritt', factIds: ['f.a'] },
    { id: 's2', text: 'Zweiter Schritt', factIds: ['f.b', 'f.c'] },
  ],
  questions: [
    { id: 'a', text: 'a', answers: answers('f.c') },
    { id: 'b', text: 'b', answers: answers('f.a') },
    { id: 'c', text: 'c', answers: answers('f.z') },
  ],
}

describe('Lektion with Schritte', () => {
  it('shows every Schritt in order before the first Frage', () => {
    let run = startRun(withSteps)
    expect(currentStep(run, withSteps)?.id).toBe('s1')
    run = nextStep(run)
    expect(currentStep(run, withSteps)?.id).toBe('s2')
    run = nextStep(run)
    expect(currentStep(run, withSteps)).toBeUndefined()
    expect(currentQuestion(run)).toBe('a')
  })

  it('resumes a run saved before Schritte existed with its Fragen', () => {
    const saved = { lessonId: '1.1', queue: ['b', 'c'], answered: 1 }
    expect(currentStep(saved, withSteps)).toBeUndefined()
    expect(currentQuestion(saved)).toBe('b')
  })

  it('finds the Schritt that teaches a misjudged Fakt', () => {
    expect(stepFor(withSteps, ['f.c'])?.id).toBe('s2')
    expect(stepFor(withSteps, ['f.a'])?.id).toBe('s1')
    expect(stepFor(withSteps, ['f.z'])).toBeUndefined()
    expect(stepFor(withSteps, [])).toBeUndefined()
    expect(stepFor(lesson, ['f.a'])).toBeUndefined()
  })
})

describe('a half-finished run', () => {
  const start = startRun(withSteps)
  const atSecondStep = nextStep(start)
  const atQuestions = nextStep(atSecondStep)

  it('is one past its first Schritt with a Frage still to answer', () => {
    expect(isHalfFinished(start)).toBe(false)
    expect(isHalfFinished(atSecondStep)).toBe(true)
    expect(isHalfFinished(atQuestions)).toBe(true)
    expect(isHalfFinished(answer(atQuestions, wrong))).toBe(true)
    expect(isHalfFinished([1, 2, 3].reduce((r) => answer(r, right), atQuestions))).toBe(false)
  })

  it('needs a checked Frage in a Lektion without Schritte', () => {
    expect(isHalfFinished(startRun(lesson))).toBe(false)
    expect(isHalfFinished(answer(startRun(lesson), wrong))).toBe(true)
    expect(isHalfFinished(answer(startRun(lesson), right))).toBe(true)
  })

  it('includes a run saved before Schritte existed', () => {
    expect(isHalfFinished({ lessonId: '1.1', queue: ['b', 'c'], answered: 1 })).toBe(true)
  })

  it('names the Schritt or Frage where it stopped', () => {
    expect(positionOf(atSecondStep, withSteps)).toBe('Schritt 2 von 2')
    expect(positionOf(atQuestions, withSteps)).toBe('Frage 1 von 3')
    expect(positionOf(answer(atQuestions, wrong), withSteps)).toBe('Frage 2 von 3')
    // Only the missed first Frage is left: the number is the one it has in the Lektion
    expect(positionOf([wrong, right, right].reduce(answer, atQuestions), withSteps)).toBe('Frage 1 von 3')
  })
})

describe('points of a run', () => {
  it('count only the first attempt at each Frage', () => {
    let run = startRun(lesson)
    run = answer(run, scored(2)) // a, comes again
    run = answer(run, scored(3)) // b
    run = answer(run, scored(0)) // c, comes again
    run = answer(run, scored(3)) // a
    run = answer(run, scored(1)) // c, comes again
    run = answer(run, scored(3)) // c
    expect(isDone(run)).toBe(true)
    expect(runPoints(run, lesson)).toEqual({ points: 5, of: 9 })
  })

  it('are full when every Frage is right at once', () => {
    const run = [1, 2, 3].reduce((r) => answer(r, right), startRun(lesson))
    expect(runPoints(run, lesson)).toEqual({ points: 9, of: 9 })
  })

  it('cover only the Fragen answered since the update, in a run saved before points existed', () => {
    const saved = { lessonId: '1.1', queue: ['b', 'c'], answered: 1 }
    expect(runPoints(answer(answer(saved, scored(2)), right), lesson)).toEqual({ points: 5, of: 6 })
  })
})

describe('a saved run', () => {
  const saved = answer(startRun(lesson), right)

  it('resumes in its own Lektion', () => {
    expect(resumableRun(lesson, saved)).toBe(saved)
    expect(resumableRun({ ...lesson, id: '1.2' }, saved)).toBeNull()
    expect(resumableRun(lesson, null)).toBeNull()
  })

  it('does not resume when one of its Fragen no longer exists', () => {
    expect(resumableRun({ ...lesson, questions: lesson.questions.slice(0, 2) }, saved)).toBeNull()
  })
})
