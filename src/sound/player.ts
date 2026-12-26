import { schedule, type SoundSignal } from './signal'

export interface SignalPlayer {
  /** Plays from the beginning; a signal still playing is stopped first. */
  play(signal: SoundSignal): void
  stop(): void
}

const HORN_HZ = 330
const VOLUME = 0.2
/** Short fades, so a tone does not click. */
const FADE_SECONDS = 0.03

/** Generates the tones in the browser; null where it cannot play sound. */
export function createSignalPlayer(Context: typeof AudioContext | undefined): SignalPlayer | null {
  if (!Context) return null
  let playing: AudioContext | null = null

  function stop() {
    void playing?.close()
    playing = null
  }

  return {
    stop,
    play(signal) {
      stop()
      const context = new Context()
      playing = context
      void context.resume()
      for (const { start, duration } of schedule(signal)) {
        const from = context.currentTime + 0.05 + start
        const to = from + duration
        const gain = context.createGain()
        gain.gain.setValueAtTime(0, from)
        gain.gain.linearRampToValueAtTime(VOLUME, from + FADE_SECONDS)
        gain.gain.setValueAtTime(VOLUME, to - FADE_SECONDS)
        gain.gain.linearRampToValueAtTime(0, to)
        gain.connect(context.destination)
        const tone = context.createOscillator()
        tone.type = 'triangle'
        tone.frequency.value = HORN_HZ
        tone.connect(gain)
        tone.start(from)
        tone.stop(to)
      }
    },
  }
}

/** The app's player, on the browser's own audio. */
export const signalPlayer = createSignalPlayer(typeof window === 'undefined' ? undefined : window.AudioContext)
