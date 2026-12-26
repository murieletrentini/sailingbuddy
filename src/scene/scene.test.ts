import { describe, expect, it } from 'vitest'
import { uferzoneLines, type Scene } from './scene'

const lake = (over: Partial<Scene>): Scene => ({ alt: 'Ufer', boats: [], ...over })

describe('the Uferzonen in a Szene', () => {
  it('end 150 m and 300 m from the shore, at the scale of the Szene', () => {
    // Shore at y 90, 5 m per unit: 150 m are 30 units, 300 m are 60 units
    expect(uferzoneLines(lake({ shore: { y: 90, zones: true }, metresPerUnit: 5 }))).toEqual({ inner: 60, outer: 30 })
  })

  it('are left out unless the Szene asks for them', () => {
    expect(uferzoneLines(lake({ shore: { y: 90 }, metresPerUnit: 5 }))).toBeUndefined()
    expect(uferzoneLines(lake({}))).toBeUndefined()
  })

  it('need a scale', () => {
    expect(() => uferzoneLines(lake({ shore: { y: 90, zones: true } }))).toThrow(/scale/)
  })
})
