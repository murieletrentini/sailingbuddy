import { describe, expect, it } from 'vitest'
import { checkContent } from '../../scripts/pipeline/checks.ts'
import { kindLabel, LARGE, type Point, type Scene, type SceneBoat } from '../scene/scene.ts'
import { allQuestions, questionFactIds } from './course.ts'
import { course } from './course.data.ts'
import { examPlan } from './examPlan.ts'
import { fahrregeln } from './fahrregeln.ts'
import { factRegister } from './facts/register.ts'

const V = (key: string) => `vortritt.419-${key}`

/** Give-way order of Ziff. 419.4 (Fakten 419-4.a to 419-4.g), highest first. Same rank or none: not decided by kind. */
const rank: Partial<Record<SceneBoat['kind'], number>> = {
  kursschiff: 0,
  schleppverband: 0,
  gueterschiff: 1,
  fischer: 2,
  sail: 3,
  row: 4,
  motor: 5,
  segelbrett: 6,
}

const sub = (a: Point, b: Point) => ({ x: a.x - b.x, y: a.y - b.y })
const heading = (b: SceneBoat) => sub(b.via ?? b.to, b.from)
/** Positive when `p` lies to Steuerbord of boat `b` (SVG y points down, so a clockwise cross product). */
const toSteuerbord = (b: SceneBoat, p: Point) => {
  const h = heading(b)
  const v = sub(p, b.from)
  return h.x * v.y - h.y * v.x
}
/** Wind blows towards this unit vector (0 = north, clockwise). */
const windVector = (deg: number) => ({ x: Math.sin((deg * Math.PI) / 180), y: -Math.cos((deg * Math.PI) / 180) })

const scenes: { owner: string; scene: Scene; factIds: string[] }[] = fahrregeln.lessons.flatMap((l) => [
  ...(l.steps ?? []).flatMap((s) => (s.scene ? [{ owner: s.id, scene: s.scene, factIds: s.factIds }] : [])),
  ...allQuestions(l).flatMap((q) => (q.scene ? [{ owner: q.id, scene: q.scene, factIds: questionFactIds(q) }] : [])),
])

describe('Szenen of the Kapitel Fahrregeln', () => {
  it('only show Fakten that their Schritt or Frage cites', () => {
    for (const { owner, scene, factIds } of scenes) {
      if (scene.factId) expect(factIds, owner).toContain(scene.factId)
      if (scene.givesWay) expect(scene.boats.map((b) => b.id), owner).toContain(scene.givesWay)
      expect(scene.alt.length, owner).toBeGreaterThan(10)
    }
  })

  it('keep every boat inside the box and clear of the wind arrow', () => {
    for (const { owner, scene } of scenes) {
      for (const b of scene.boats) {
        // half a hull length of room: about 12 units for large ships, 6 for the rest
        const margin = LARGE.has(b.kind) ? 12 : 6
        for (const p of [b.from, ...(b.via ? [b.via] : []), b.to]) {
          expect(p.x, `${owner} ${b.id}`).toBeGreaterThanOrEqual(margin)
          expect(p.x, `${owner} ${b.id}`).toBeLessThanOrEqual(100 - margin)
          // and room for the label above the boat
          expect(p.y, `${owner} ${b.id}`).toBeGreaterThanOrEqual(LARGE.has(b.kind) ? 18 : 10)
          expect(p.y, `${owner} ${b.id}`).toBeLessThanOrEqual(100 - margin)
          // the label (about 1.9 units per letter, centred) fits across the box
          const half = ((b.label ?? kindLabel[b.kind]).length * 1.9) / 2
          expect(p.x - half, `${owner} ${b.id} label`).toBeGreaterThanOrEqual(0)
          expect(p.x + half, `${owner} ${b.id} label`).toBeLessThanOrEqual(100)
          if (scene.windTowards !== undefined) expect(p.x < 24 && p.y < 34, `${owner} ${b.id} under the wind arrow`).toBe(false)
        }
      }
    }
  })

  it('draw distances to scale and keep every mark inside the box', () => {
    for (const { owner, scene } of scenes) {
      const inside = (p: Point) => {
        for (const v of [p.x, p.y]) {
          expect(v, owner).toBeGreaterThanOrEqual(0)
          expect(v, owner).toBeLessThanOrEqual(100)
        }
      }
      for (const m of scene.marks ?? []) {
        if (m.kind !== 'distance') {
          inside(m.at)
          continue
        }
        inside(m.from)
        inside(m.to)
        const metres = Math.hypot(m.to.x - m.from.x, m.to.y - m.from.y) * scene.metresPerUnit!
        expect(Math.abs(metres - m.metres), owner).toBeLessThan(1)
      }
    }
  })

  it('let the lower boat in the Rangfolge give way, unless the blue light or a manövrierunfähiges Schiff overrides it', () => {
    for (const { owner, scene } of scenes) {
      if (!scene.givesWay || scene.boats.length !== 2 || scene.factId === V('3.a') || scene.factId === 'fahrregeln.419-11.c') continue
      const [a, b] = scene.boats
      const [rankA, rankB] = [rank[a.kind], rank[b.kind]]
      if (rankA === undefined || rankB === undefined || rankA === rankB) continue
      const lower = rankA > rankB ? a : b
      expect(scene.givesWay, owner).toBe(lower.id)
    }
  })

  it('let everyone give way to the manövrierunfähiges Schiff with the red flag (419-11.c)', () => {
    const shown = scenes.filter((s) => s.scene.factId === 'fahrregeln.419-11.c')
    expect(shown.length).toBeGreaterThan(0)
    for (const { owner, scene } of shown) expect(scene.boats.find((b) => b.id === scene.givesWay)!.flag, owner).not.toBe('rot')
  })

  it('let the motor boat that has the other at Steuerbord give way (419-5.a)', () => {
    for (const { owner, scene } of scenes.filter((s) => s.scene.factId === V('5.a'))) {
      const giver = scene.boats.find((b) => b.id === scene.givesWay)!
      const other = scene.boats.find((b) => b !== giver)!
      expect(toSteuerbord(giver, other.from), owner).toBeGreaterThan(0)
    }
  })

  it('let both turn to Steuerbord when meeting head-on (419-5.b)', () => {
    for (const { owner, scene } of scenes.filter((s) => s.scene.factId === V('5.b'))) {
      expect(scene.givesWay, owner).toBeUndefined()
      for (const b of scene.boats) {
        const other = scene.boats.find((o) => o !== b)!
        // seen along the line towards the other boat, each one turns to Steuerbord
        const straight = { ...b, via: undefined, to: other.from }
        expect(toSteuerbord(straight, b.via!), owner).toBeGreaterThan(0)
      }
    }
  })

  it('let the boat coming from behind give way when overtaking (419-6.a)', () => {
    for (const { owner, scene } of scenes.filter((s) => s.scene.factId === V('6.a'))) {
      const giver = scene.boats.find((b) => b.id === scene.givesWay)!
      const other = scene.boats.find((b) => b !== giver)!
      const h = heading(other)
      const v = sub(giver.from, other.from)
      expect(h.x * v.x + h.y * v.y, owner).toBeLessThan(0)
    }
  })

  it('let the Segelschiff with wind from Backbord give way (419-7.a, 419-7.c)', () => {
    for (const { owner, scene } of scenes.filter((s) => s.scene.factId === V('7.a'))) {
      const giver = scene.boats.find((b) => b.id === scene.givesWay)!
      const other = scene.boats.find((b) => b !== giver)!
      // Grosssegel on Steuerbord means wind from Backbord
      expect(giver.sail, owner).toBe('steuerbord')
      expect(other.sail, owner).toBe('backbord')
    }
  })

  it('draw the Grosssegel on the side away from the wind (419-7.c)', () => {
    for (const { owner, scene } of scenes) {
      if (scene.windTowards === undefined) continue
      const w = windVector(scene.windTowards)
      for (const b of scene.boats.filter((b) => b.sail)) {
        const h = heading(b)
        // where the wind blows to, relative to the boat: positive = Steuerbord
        const side = h.x * w.y - h.y * w.x
        if (Math.abs(side) < 1e-6) continue
        expect(b.sail, `${owner} ${b.id}`).toBe(side > 0 ? 'steuerbord' : 'backbord')
      }
    }
  })

  it('let the Segelschiff further to Luv give way when the wind is on the same side (419-7.b)', () => {
    for (const { owner, scene } of scenes.filter((s) => s.scene.factId === V('7.b'))) {
      const w = windVector(scene.windTowards!)
      const giver = scene.boats.find((b) => b.id === scene.givesWay)!
      const other = scene.boats.find((b) => b !== giver)!
      const along = (p: Point) => p.x * w.x + p.y * w.y
      expect(along(giver.from), owner).toBeLessThan(along(other.from))
      expect(giver.sail, owner).toBe(other.sail)

      // both come from the left on courses meeting at an acute angle, then the giver turns up towards the wind
      const course = (from: Point, to: Point) => (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI
      const before = course(giver.from, giver.via!)
      const held = course(other.from, other.to)
      expect(Math.max(giver.from.x, other.from.x), owner).toBeLessThan(20)
      expect(before - held, owner).toBeGreaterThan(15)
      expect(before - held, owner).toBeLessThan(60)
      expect(along(giver.to), owner).toBeLessThan(along(giver.via!))
      expect(course(giver.via!, giver.to), owner).toBeLessThan(held)
    }
  })

  it('show the boats of a Frage on their course before anyone gives way', () => {
    const lesson = fahrregeln.lessons.find((l) => l.id === '1.6')!
    const moving = lesson.steps!.find((s) => s.id === '1.6-s3')!.scene!.boats.find((b) => b.id === 'a')!
    const picture = lesson.questions.find((q) => q.id === '1.6-q2')!.scene!.boats.find((b) => b.id === 'a')!
    const h = heading(moving)
    const shown = heading(picture)
    expect(Math.atan2(shown.y, shown.x)).toBeCloseTo(Math.atan2(h.y, h.x))
  })
})

describe('the course data', () => {
  it('passes the traceability and coverage checks', () => {
    const { problems } = checkContent({ course, facts: factRegister, rows: examPlan })
    expect(problems).toEqual([])
  })

  it('has unique ids for Fakten, Kapitel, Lektionen, Schritte and Fragen', () => {
    const lessons = course.chapters.flatMap((c) => c.lessons)
    const groups = {
      facts: factRegister.map((f) => f.id),
      chapters: course.chapters.map((c) => c.id),
      lessons: lessons.map((l) => l.id),
      steps: lessons.flatMap((l) => (l.steps ?? []).map((s) => s.id)),
      questions: lessons.flatMap((l) => allQuestions(l).map((q) => q.id)),
    }
    for (const [name, ids] of Object.entries(groups)) expect(new Set(ids).size, name).toBe(ids.length)
  })
})

/** Item-writing rules after Haladyna, Downing and Rodriguez, as far as a test can see them. */
describe('the wording of the Fragen', () => {
  const questions = fahrregeln.lessons.flatMap(allQuestions)
  const plain = (text: string) => text.toLowerCase().replace(/[^a-zäöü0-9 ]/g, '')

  it('uses no words that give an answer away, and Swiss spelling', () => {
    for (const q of questions) {
      for (const text of [q.text, ...q.answers.map((a) => a.text)]) expect(text, q.id).not.toMatch(/ß/)
      for (const a of q.answers) expect(a.text, q.id).not.toMatch(/\b(immer|nie|niemals|nur|bloss|alle|keine der|beides|sowohl)\b/i)
    }
  })

  it('asks in positive wording', () => {
    for (const q of questions) expect(q.text, q.id).not.toMatch(/\b(nicht|falsch)\b/i)
  })

  it('repeats no Frage and no answer within a Frage', () => {
    expect(new Set(questions.map((q) => plain(q.text))).size).toBe(questions.length)
    for (const q of questions) expect(new Set(q.answers.map((a) => plain(a.text))).size, q.id).toBe(3)
  })

  it('mixes one and two right answers', () => {
    const two = questions.filter((q) => q.answers.filter((a) => a.right).length === 2).length
    expect(two / questions.length).toBeGreaterThan(0.4)
    expect(two / questions.length).toBeLessThan(0.6)
  })

  it('spreads the right answers evenly over the three places', () => {
    const at = [0, 1, 2].map((i) => questions.filter((q) => q.answers[i].right).length)
    expect(Math.max(...at) - Math.min(...at), at.join(' / ')).toBeLessThanOrEqual(5)
  })

  it('does not make the right answers recognisable by their length', () => {
    const length = (right: boolean) => {
      const texts = questions.flatMap((q) => q.answers.filter((a) => a.right === right).map((a) => a.text.length))
      return texts.reduce((sum, n) => sum + n, 0) / texts.length
    }
    expect(Math.abs(length(true) - length(false))).toBeLessThan(5)
    // With one right answer, it is the longest about one time in three
    const single = questions.filter((q) => q.answers.filter((a) => a.right).length === 1)
    const longest = single.filter((q) => q.answers.every((a) => a.right || a.text.length < q.answers.find((x) => x.right)!.text.length))
    expect(longest.length / single.length).toBeLessThan(0.45)
  })
})
