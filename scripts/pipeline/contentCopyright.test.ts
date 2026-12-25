import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { course } from '../../src/content/course.data.ts'
import { allQuestions } from '../../src/content/course.ts'
import { factRegister } from '../../src/content/facts/register.ts'
import { allOcrTexts, hasBook } from '../book/pages.ts'
import { FINGERPRINT_FILE, fingerprints, sharedSequences } from './copyright.ts'

const committed = () => new Set(readFileSync(FINGERPRINT_FILE, 'utf8').split(/\r?\n/).filter(Boolean))

function fromOcr(): Set<string> {
  const all = new Set<string>()
  for (const text of allOcrTexts()) for (const h of fingerprints(text)) all.add(h)
  return all
}

/** Locally the full OCR text; in CI the committed fingerprints. */
const bookFingerprints = () => (hasBook() ? fromOcr() : committed())

/** Every text we show or keep as our own wording, each checked on its own. */
function ourTexts(): { where: string; text: string }[] {
  const lessons = course.chapters.filter((c) => !c.placeholder).flatMap((c) => c.lessons)
  return [
    ...lessons.flatMap((l) => (l.steps ?? []).map((s) => ({ where: s.id, text: s.text }))),
    ...lessons.flatMap((l) => allQuestions(l).flatMap((q) => [{ where: q.id, text: q.text }, ...q.answers.map((a, i) => ({ where: `${q.id} answer ${i + 1}`, text: a.text }))])),
    ...lessons.flatMap((l) => [...(l.steps ?? []).map((s) => s.scene), ...allQuestions(l).map((q) => q.scene)].flatMap((sc) => (sc ? [{ where: `Szene in ${l.id}`, text: sc.alt }] : []))),
    ...factRegister.map((f) => ({ where: f.id, text: f.claim })),
  ]
}

describe('copyright guard over our content', () => {
  const source = bookFingerprints()

  it('has book fingerprints to compare against', () => {
    expect(source.size).toBeGreaterThan(10_000)
  })

  it.runIf(hasBook())('has committed fingerprints that match the local book OCR (else run pnpm book:fingerprints)', () => {
    const file = committed()
    expect(file.size).toBe(source.size)
    expect([...source].every((h) => file.has(h))).toBe(true)
  })

  it('shares no run of 8 or more words with the book', () => {
    const found = ourTexts().flatMap(({ where, text }) => sharedSequences(text, source).map((run) => `${where}: «${run}»`))
    expect(found).toEqual([])
  })
})
