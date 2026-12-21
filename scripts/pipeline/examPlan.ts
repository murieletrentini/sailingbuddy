/** Questions in the shared Kat. A/D theory exam (asa "Prüfungsform"). */
export const EXAM_QUESTIONS = 60

const MARKER = /^\W{0,3}zi[fl]f[.,]?\s*([1-9]\d{2})(\.\d+)?(?=\s|\||$)/i

/** The Ziffern whose margin markers start the lines of a page, in order. */
function markers(text: string): { ziffer: string; first: boolean }[] {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  return lines.flatMap((line, i) => {
    const m = MARKER.exec(line)
    return m ? [{ ziffer: m[1] + (m[2] ?? ''), first: i === 0 }] : []
  })
}

const group = (ziffer: string) => Number(ziffer.slice(0, 3))

/** A marker is a section start if it follows the book's order: same Kapitel or the next one. */
function follows(ziffer: string, current: string | undefined): boolean {
  if (!current) return true
  const g = group(ziffer)
  const c = group(current)
  return g >= c && Math.floor(g / 100) - Math.floor(c / 100) <= 1
}

/** Pages per Ziffer, from page texts in book order. A page shared by several Ziffern is split evenly. */
export function pageShares(pages: string[]): Map<string, number> {
  const shares = new Map<string, number>()
  let current: string | undefined
  for (const text of pages) {
    const ziffern: string[] = []
    const found = markers(text)
    if (current && !found[0]?.first) ziffern.push(current)
    for (const { ziffer } of found) {
      if (!follows(ziffer, current)) continue
      if (!ziffern.includes(ziffer)) ziffern.push(ziffer)
      current = ziffer
    }
    for (const z of ziffern) shares.set(z, (shares.get(z) ?? 0) + 1 / ziffern.length)
  }
  return shares
}

/** A Prüfungsraster row claims the Ziffern that start with one of its prefixes. */
export interface RowZiffern {
  id: string
  ziffern: string[]
}

export interface ExamRowWeight {
  id: string
  pages: number
  /** Share of in-scope pages, in percent, one decimal. */
  weight: number
  /** Expected questions out of 60, one decimal. */
  expectedQuestions: number
}

const round1 = (n: number) => Math.round(n * 10) / 10

const claims = (prefix: string, ziffer: string) => ziffer === prefix || ziffer.startsWith(prefix + '.')

/** The row whose prefix matches the Ziffer most closely; Ziffern no row claims are out of scope. */
function rowOf(ziffer: string, rows: RowZiffern[]): string | undefined {
  let best: { id: string; length: number } | undefined
  for (const row of rows)
    for (const prefix of row.ziffern)
      if (claims(prefix, ziffer) && prefix.length > (best?.length ?? -1)) best = { id: row.id, length: prefix.length }
  return best?.id
}

/** Weights of the rows, in the given order. */
export function examRows(shares: Map<string, number>, rows: RowZiffern[]): ExamRowWeight[] {
  const pages = new Map<string, number>()
  for (const [ziffer, share] of shares) {
    const id = rowOf(ziffer, rows)
    if (id) pages.set(id, (pages.get(id) ?? 0) + share)
  }
  const total = [...pages.values()].reduce((sum, p) => sum + p, 0)
  return rows.map(({ id }) => {
    const p = pages.get(id) ?? 0
    return {
      id,
      pages: round1(p),
      weight: round1((p / total) * 100),
      expectedQuestions: round1((p / total) * EXAM_QUESTIONS),
    }
  })
}
