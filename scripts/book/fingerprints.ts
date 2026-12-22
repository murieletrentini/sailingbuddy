/**
 * Writes the committed fingerprint file for the copyright guard in CI (ADR 0002, ADR 0003):
 * salted hashes of every 8-word sequence of the book OCR. The book text cannot be read back from them.
 * Run: node scripts/book/fingerprints.ts   (needs the git-ignored .book/ folder)
 */
import { writeFileSync } from 'node:fs'
import { fingerprints, FINGERPRINT_FILE } from '../pipeline/copyright.ts'
import { allOcrTexts, hasBook } from './pages.ts'

if (!hasBook()) {
  console.error('No .book/ folder: the book OCR is needed for the fingerprints.')
  process.exit(1)
}

const hashes = new Set<string>()
for (const text of allOcrTexts()) for (const h of fingerprints(text)) hashes.add(h)
writeFileSync(FINGERPRINT_FILE, [...hashes].sort().join('\n') + '\n')
console.log(`${hashes.size} fingerprints written to ${FINGERPRINT_FILE}`)
