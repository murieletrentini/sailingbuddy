import { createHash } from 'node:crypto'
import { join } from 'node:path'

/** Our content may share at most this many consecutive words with the book. */
export const SEQUENCE_LENGTH = 8

/** Committed hashes of the book's word sequences, for CI where the book is not available. */
export const FINGERPRINT_FILE = join(import.meta.dirname, 'book-fingerprints.txt')

/** Public salt: it only keeps the fingerprints from matching other hash lists. */
const SALT = 'sailingbuddy-book-guard-v1'

/** Lower-case words without punctuation; words split by a hyphen at a line end are joined. */
export function words(text: string): string[] {
  return text
    .replace(/(\p{L})-\s*\n\s*(\p{L})/gu, '$1$2')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
}

function sequences(w: string[]): string[] {
  const out: string[] = []
  for (let i = 0; i + SEQUENCE_LENGTH <= w.length; i++) out.push(w.slice(i, i + SEQUENCE_LENGTH).join(' '))
  return out
}

const hash = (sequence: string) => createHash('sha256').update(SALT).update(sequence).digest('base64url').slice(0, 12)

/** Hashes of every word sequence of the source; the text cannot be read back from them. */
export function fingerprints(source: string): Set<string> {
  return new Set(sequences(words(source)).map(hash))
}

/** The longest word runs (at least SEQUENCE_LENGTH words) our text shares with the fingerprinted source. */
export function sharedSequences(text: string, source: Set<string>): string[] {
  const w = words(text)
  const hits = sequences(w).map((s) => source.has(hash(s)))
  const runs: string[] = []
  for (let i = 0; i < hits.length; i++) {
    if (!hits[i]) continue
    let end = i
    while (hits[end + 1]) end++
    runs.push(w.slice(i, end + SEQUENCE_LENGTH).join(' '))
    i = end
  }
  return [...new Set(runs)]
}
