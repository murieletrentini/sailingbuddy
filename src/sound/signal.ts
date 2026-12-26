/** Schallzeichen: a row of long and short tones (book Ziff. 523). */
export interface SoundSignal {
  /** As the book and the app name it, e.g. «vier kurze Töne». */
  name: string
  tones: ('long' | 'short')[]
}

export const DREI_LANGE_TOENE: SoundSignal = { name: 'drei lange Töne', tones: ['long', 'long', 'long'] }
export const VIER_KURZE_TOENE: SoundSignal = { name: 'vier kurze Töne', tones: ['short', 'short', 'short', 'short'] }

/** Seconds, as the book gives them (Ziff. 523, p. 89; BSV Art. 33 Abs. 2). */
export const TONE_SECONDS = { long: 4, short: 1 } as const
const PAUSE_SECONDS = 1

/** When each tone starts and how long it lasts, in seconds. */
export function schedule({ tones }: SoundSignal): { start: number; duration: number }[] {
  let at = 0
  return tones.map((tone) => {
    const start = at
    const duration = TONE_SECONDS[tone]
    at += duration + PAUSE_SECONDS
    return { start, duration }
  })
}
