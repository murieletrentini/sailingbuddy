import { describe, expect, it } from 'vitest'
import { answer, currentQuestion, currentStep, isDone, nextStep, startReview, startRun, stepFor } from './run'

const lesson = {
  id: '1.1',
  title: 'Lektion 1.1',
  questions: ['a', 'b', 'c'].map((id) => ({ id, text: id, answers: ['x', 'y', 'z'], correct: 0 })),
}

describe('question run', () => {
  it('asks the questions in order and is done when all are right', () => {
    let run = startRun(lesson)
    expect(currentQuestion(run)).toBe('a')
    run = answer(run, true)
    run = answer(run, true)
    expect(currentQuestion(run)).toBe('c')
    run = answer(run, true)
    expect(isDone(run)).toBe(true)
    expect(run.hadWrong).toBe(false)
  })

  it('queues a wrong question again at the end until it is right', () => {
    let run = startRun(lesson)
    run = answer(run, false)
    expect(run.queue).toEqual(['b', 'c', 'a'])
    run = answer(answer(run, true), true)
    expect(currentQuestion(run)).toBe('a')
    run = answer(run, false)
    expect(isDone(run)).toBe(false)
    run = answer(run, true)
    expect(isDone(run)).toBe(true)
    expect(run.hadWrong).toBe(true)
  })

  it('counts progress for the bar', () => {
    let run = startRun(lesson)
    expect(run.answered).toBe(0)
    run = answer(run, false)
    run = answer(run, true)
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
    { id: 'a', text: 'a', answers: ['x', 'y', 'z'], correct: 0, factIds: ['f.c'] },
    { id: 'b', text: 'b', answers: ['x', 'y', 'z'], correct: 0, factIds: ['f.a'] },
    { id: 'c', text: 'c', answers: ['x', 'y', 'z'], correct: 0, factIds: ['f.z'] },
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

  it('starts a Wiederholung with the Fragen, not the Schritte', () => {
    const run = startReview(withSteps)
    expect(currentStep(run, withSteps)).toBeUndefined()
    expect(currentQuestion(run)).toBe('a')
  })

  it('resumes a run saved before Schritte existed with its Fragen', () => {
    const saved = { lessonId: '1.1', queue: ['b', 'c'], answered: 1, hadWrong: false }
    expect(currentStep(saved, withSteps)).toBeUndefined()
    expect(currentQuestion(saved)).toBe('b')
  })

  it('finds the Schritt that teaches the Fakt a Frage tests', () => {
    expect(stepFor(withSteps, 'a')?.id).toBe('s2')
    expect(stepFor(withSteps, 'b')?.id).toBe('s1')
    expect(stepFor(withSteps, 'c')).toBeUndefined()
    expect(stepFor(lesson, 'a')).toBeUndefined()
  })
})
