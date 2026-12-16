import { describe, expect, it } from 'vitest'
import { answer, currentQuestion, isDone, startRun } from './run'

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
