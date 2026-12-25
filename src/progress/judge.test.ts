import { describe, expect, it } from 'vitest'
import { judge } from './judge'

/** A Frage from a key such as 'RFF' (R = right answer); option n is proved by Fakt f.n. */
const frage = (key: string) => ({
  id: 'q',
  text: 'Was gilt?',
  answers: [...key].map((k, i) => ({ text: `Antwort ${i + 1}`, right: k === 'R', factIds: [`f.${i + 1}`] })),
})

/** Ticks as a string: 'x' ticked, '-' left empty. */
const ticks = (s: string) => [...s].flatMap((c, i) => (c === 'x' ? [i] : []))

describe('judging a Frage', () => {
  // Expected points as observed in the official demo: 1 per answer judged right, 0 for a blank Frage.
  it.each([
    ['RFF', 'x--', 3],
    ['RFF', 'xx-', 2],
    ['RFF', 'x-x', 2],
    ['RFF', 'xxx', 1],
    ['RFF', '-x-', 1],
    ['RFF', '--x', 1],
    ['RFF', '-xx', 0],
    ['RFF', '---', 0],
    ['RRF', 'xx-', 3],
    ['RRF', 'x--', 2],
    ['RRF', '-x-', 2],
    ['RRF', 'xxx', 2],
    ['RRF', 'x-x', 1],
    ['RRF', '-xx', 1],
    ['RRF', '--x', 0],
    ['RRF', '---', 0],
  ])('gives a Frage %s ticked %s %i points', (key, ticked, points) => {
    const result = judge(frage(key), ticks(ticked))
    expect(result.points).toBe(points)
    expect(result.full).toBe(points === 3)
  })

  it('names the Fakten behind a wrong tick and a missed right answer', () => {
    expect(judge(frage('RFF'), ticks('-x-')).misjudged).toEqual(['f.1', 'f.2'])
    expect(judge(frage('RRF'), ticks('x--')).misjudged).toEqual(['f.2'])
    expect(judge(frage('RRF'), ticks('xx-')).misjudged).toEqual([])
  })

  it('counts only the missed right answers of a blank Frage as misjudged', () => {
    const result = judge(frage('RRF'), [])
    expect(result.blank).toBe(true)
    expect(result.misjudged).toEqual(['f.1', 'f.2'])
  })
})
