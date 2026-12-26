import { expect, it, vi } from 'vitest'
import { createSignalPlayer } from './player'
import { VIER_KURZE_TOENE } from './signal'

/** Stands in for the browser's audio, which jsdom does not have. */
function fakeAudio() {
  const tones: { start: number; stop: number }[] = []
  const contexts: { close: ReturnType<typeof vi.fn> }[] = []
  class FakeContext {
    currentTime = 0
    destination = {}
    close = vi.fn(async () => {})
    resume = vi.fn(async () => {})
    constructor() {
      contexts.push(this)
    }
    createGain() {
      return { connect: () => {}, gain: { setValueAtTime: () => {}, linearRampToValueAtTime: () => {} } }
    }
    createOscillator() {
      const tone = { start: NaN, stop: NaN }
      tones.push(tone)
      return { type: '', frequency: { value: 0 }, connect: () => {}, start: (t: number) => (tone.start = t), stop: (t: number) => (tone.stop = t) }
    }
  }
  return { tones, contexts, Context: FakeContext as unknown as typeof AudioContext }
}

it('plays every tone for its length', () => {
  const { tones, Context } = fakeAudio()
  createSignalPlayer(Context)!.play(VIER_KURZE_TOENE)
  expect(tones.map((t) => Math.round(t.stop - t.start))).toEqual([1, 1, 1, 1])
})

it('starts from the beginning when played again, without overlap', () => {
  const { contexts, Context } = fakeAudio()
  const player = createSignalPlayer(Context)!
  player.play(VIER_KURZE_TOENE)
  player.play(VIER_KURZE_TOENE)
  expect(contexts).toHaveLength(2)
  expect(contexts[0].close).toHaveBeenCalled()
  expect(contexts[1].close).not.toHaveBeenCalled()
})

it('is not available without audio support', () => {
  expect(createSignalPlayer(undefined)).toBeNull()
})
