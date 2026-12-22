import { findFact } from './facts/register.ts'

const list = (items: string[]) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} und ${items[items.length - 1]}`)

/** Where the Fakten come from in the book, for the feedback, e.g. «Ziff. 419.7, S. 62». */
export function sourceLabel(factIds: string[] | undefined): string | undefined {
  const facts = (factIds ?? []).map(findFact).filter((f) => f !== undefined)
  if (facts.length === 0) return undefined
  const ziffern = [...new Set(facts.map((f) => f.source.book.ziffer))].sort((a, b) => a.localeCompare(b, 'de', { numeric: true }))
  const pages = [...new Set(facts.map((f) => f.source.book.page))].sort((a, b) => a - b).map(String)
  return `Ziff. ${list(ziffern)}, S. ${list(pages)}`
}
