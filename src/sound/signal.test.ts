import { describe, expect, it } from 'vitest'
import { DREI_LANGE_TOENE, schedule, VIER_KURZE_TOENE } from './signal'

describe('the timing of a Schallzeichen (book Ziff. 523, p. 89)', () => {
  it('plays four short tones of 1 s with pauses of 1 s', () => {
    expect(schedule(VIER_KURZE_TOENE)).toEqual([
      { start: 0, duration: 1 },
      { start: 2, duration: 1 },
      { start: 4, duration: 1 },
      { start: 6, duration: 1 },
    ])
  })

  it('plays three long tones of 4 s with pauses of 1 s', () => {
    expect(schedule(DREI_LANGE_TOENE)).toEqual([
      { start: 0, duration: 4 },
      { start: 5, duration: 4 },
      { start: 10, duration: 4 },
    ])
  })
})
