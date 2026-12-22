import { describe, expect, it } from 'vitest'
import { checkContent } from '../../scripts/pipeline/checks.ts'
import { kindLabel, LARGE, type Point, type Scene, type SceneBoat } from '../scene/scene.ts'
import { course } from './course.data.ts'
import { examPlan } from './examPlan.ts'
import { fahrregeln } from './fahrregeln.ts'
import { factRegister } from './facts/register.ts'

const V = (key: string) => `vortritt.419-${key}`

/** Give-way order of Ziff. 419.4 (Fakten 419-4.a to 419-4.g), highest first. Same rank: not decided by kind. */
const rank: Record<SceneBoat['kind'], number> = {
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
  ...l.questions.flatMap((q) => (q.scene ? [{ owner: q.id, scene: q.scene, factIds: q.factIds ?? [] }] : [])),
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

  it('let the lower boat in the Rangfolge give way, unless the blue light overrides it', () => {
    for (const { owner, scene } of scenes) {
      if (!scene.givesWay || scene.boats.length !== 2 || scene.factId === V('3.a')) continue
      const [a, b] = scene.boats
      if (rank[a.kind] === rank[b.kind]) continue
      const lower = rank[a.kind] > rank[b.kind] ? a : b
      expect(scene.givesWay, owner).toBe(lower.id)
    }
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
    const lesson = fahrregeln.lessons.find((l) => l.id === '1.5')!
    const moving = lesson.steps!.find((s) => s.id === '1.5-s3')!.scene!.boats.find((b) => b.id === 'a')!
    const picture = lesson.questions.find((q) => q.id === '1.5-q2')!.scene!.boats.find((b) => b.id === 'a')!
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
      questions: lessons.flatMap((l) => l.questions.map((q) => q.id)),
    }
    for (const [name, ids] of Object.entries(groups)) expect(new Set(ids).size, name).toBe(ids.length)
  })

  it('gives every Frage three answers with exactly one right', () => {
    for (const q of fahrregeln.lessons.flatMap((l) => l.questions)) {
      expect(q.answers, q.id).toHaveLength(3)
      expect(q.correct, q.id).toBeGreaterThanOrEqual(0)
      expect(q.confusedWith?.filter((c) => c === null), q.id).toHaveLength(1)
    }
  })
})
