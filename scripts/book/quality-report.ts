/**
 * Writes the OCR quality report to .book/quality-report.md (local only, never committed).
 * Run: node scripts/book/quality-report.ts
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { BOOK_DIR, hasBook } from './pages.ts'

/** Words below this Tesseract confidence count as uncertain. */
const LOW = 70
/** A page needs a rescan, or reading from the image, below this mean confidence or above this low share. */
const PAGE_MEAN = 80
const PAGE_LOW_SHARE = 0.15

export interface PageQuality {
  file: string
  words: number
  mean: number
  lowShare: number
  uncertainNumbers: string[]
  flagged: boolean
}

export function pageQuality(file: string, tsv: string): PageQuality {
  const rows = tsv.split('\n').slice(1).map((l) => l.split('\t'))
  const words = rows.filter((r) => r.length >= 12 && r[0] === '5' && r[11].trim() !== '').map((r) => ({ conf: Number(r[10]), text: r[11].trim() }))
  const mean = words.length ? words.reduce((s, w) => s + w.conf, 0) / words.length : 0
  const lowShare = words.length ? words.filter((w) => w.conf < LOW).length / words.length : 0
  const uncertainNumbers = words.filter((w) => /\d/.test(w.text) && w.conf < LOW + 10).map((w) => `${w.text} (${Math.round(w.conf)})`)
  return { file, words: words.length, mean, lowShare, uncertainNumbers, flagged: words.length > 0 && (mean < PAGE_MEAN || lowShare > PAGE_LOW_SHARE) }
}

export function writeQualityReport(): PageQuality[] {
  const pages = ['ocr', join('rescan', 'ocr')].flatMap((dir) =>
    readdirSync(join(BOOK_DIR, dir))
      .filter((f) => f.endsWith('.tsv'))
      .map((f) => pageQuality(join(dir, f), readFileSync(join(BOOK_DIR, dir, f), 'utf8'))),
  )
  const pct = (n: number) => `${Math.round(n * 100)} %`
  const lines = [
    '# OCR quality report',
    '',
    `Words below ${LOW} % confidence count as low. Flagged pages (mean below ${PAGE_MEAN} % or more than ${pct(PAGE_LOW_SHARE)} low words) need a rescan or reading from the image. The page map (page-sources.tsv) says which image is used per scan page.`,
    '',
    '| File | Words | Mean conf. | Low words | Flag | Uncertain tokens with digits |',
    '|---|---:|---:|---:|---|---|',
    ...pages.map((p) => `| ${p.file} | ${p.words} | ${p.mean.toFixed(1)} | ${pct(p.lowShare)} | ${p.flagged ? 'check' : ''} | ${p.uncertainNumbers.join(', ')} |`),
    '',
  ]
  writeFileSync(join(BOOK_DIR, 'quality-report.md'), lines.join('\n'))
  return pages
}

if (import.meta.main) {
  if (!hasBook()) {
    console.error('No .book/ folder: run scripts/book/build.ts first.')
    process.exit(1)
  }
  const pages = writeQualityReport()
  console.log(`${pages.length} pages, ${pages.filter((p) => p.flagged).length} flagged: .book/quality-report.md`)
}
