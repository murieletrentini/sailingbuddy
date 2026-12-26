import type { Scene } from '../scene/scene.ts'
import type { Answer, Question, Step } from './course.ts'

/** Short forms for writing Schritte and Fragen as data. */

export const right = (text: string, ...factIds: string[]): Answer => ({ text, right: true, factIds })

/** A wrong answer: the Fakt it is confused with, then the Fakten that prove it false. */
export const wrong = (text: string, confusedWith: string, ...factIds: string[]): Answer => ({ text, right: false, confusedWith, factIds })

/** Writes Fragen that belong to one Prüfungsraster row, unless they name another. */
export const frageIn =
  (examRow: string) =>
  (id: string, text: string, answers: Answer[], extra: Partial<Question> = {}): Question => ({ id, text, answers, examRow, ...extra })

export const step = (id: string, text: string, factIds: string[], scene?: Scene, extra: Partial<Step> = {}): Step => ({ id, text, factIds, scene, ...extra })

/** A still picture for a Frage: each boat a little way along its first course, before anyone gives way, no highlight. */
export const still = (scene: Scene, alt: string): Scene => ({
  ...scene,
  alt,
  givesWay: undefined,
  factId: undefined,
  boats: scene.boats.map(({ via, ...b }) => {
    if (!via && b.from.x === b.to.x && b.from.y === b.to.y) return b // lies still
    const aim = via ?? b.to
    const share = (0.3 * Math.hypot(b.to.x - b.from.x, b.to.y - b.from.y)) / Math.hypot(aim.x - b.from.x, aim.y - b.from.y)
    return { ...b, to: { x: b.from.x + (aim.x - b.from.x) * share, y: b.from.y + (aim.y - b.from.y) * share } }
  }),
})
