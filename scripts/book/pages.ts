import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The local, git-ignored book folder (ADR 0002, ADR 0003). */
export const BOOK_DIR = join(import.meta.dirname, '..', '..', '.book')

export const hasBook = () => existsSync(join(BOOK_DIR, 'ocr'))

function ocrText(dir: string, prefix: string): string {
  const file = readdirSync(join(BOOK_DIR, dir)).find((f) => f.startsWith(prefix) && f.endsWith('.txt'))
  if (!file) throw new Error(`No OCR text for ${prefix} in ${dir}`)
  return readFileSync(join(BOOK_DIR, dir, file), 'utf8')
}

/** Best OCR text of every scan page, in book order, using the page map (rescans over originals). */
export function bookPages(): string[] {
  const map = new Map<number, string>()
  for (const line of readFileSync(join(BOOK_DIR, 'page-sources.tsv'), 'utf8').split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue
    const [scan, source] = line.split('\t')
    map.set(Number(scan), source)
  }
  const scans = readdirSync(join(BOOK_DIR, 'ocr')).filter((f) => /^scan-\d{3}-\d{3}\.txt$/.test(f)).length
  return Array.from({ length: scans }, (_, i) => {
    const n = i + 1
    const source = map.get(n) ?? 'orig'
    if (source === 'orig') return ocrText('ocr', `scan-${String(n).padStart(3, '0')}-`)
    return source.split('+').map((id) => ocrText(join('rescan', 'ocr'), `${id}-`)).join('\n')
  })
}

/** Every OCR text, originals and rescans, for the copyright fingerprints. */
export function allOcrTexts(): string[] {
  return ['ocr', join('rescan', 'ocr')].flatMap((dir) =>
    readdirSync(join(BOOK_DIR, dir))
      .filter((f) => f.endsWith('.txt'))
      .map((f) => readFileSync(join(BOOK_DIR, dir, f), 'utf8')),
  )
}
