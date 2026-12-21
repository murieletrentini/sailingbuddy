/**
 * Rebuilds the local book source in .book/ from the scanned PDFs (ADR 0003). Nothing it writes is committed.
 *
 * Run: node scripts/book/build.ts <scan.pdf> [rescan.pdf]
 *
 * Needs poppler (pdfimages), Tesseract 5 with the German model (deu) and ocrmypdf. Tools are taken from PATH,
 * or from the environment variables PDFIMAGES, TESSERACT and OCRMYPDF; TESSDATA_PREFIX points at the models.
 * The page map .book/page-sources.tsv (scan page → best image) is kept: you edit it after looking at the report.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { BOOK_DIR } from './pages.ts'
import { writeQualityReport } from './quality-report.ts'

const [scan, rescan] = process.argv.slice(2)
if (!scan) {
  console.error('Usage: node scripts/book/build.ts <scan.pdf> [rescan.pdf]')
  process.exit(1)
}

const tool = (name: string) => process.env[name.toUpperCase()] ?? name
const run = (name: string, args: string[]) => execFileSync(tool(name), args, { stdio: ['ignore', 'ignore', 'inherit'] })

/** Extracts the page images unchanged (no recompression), then OCRs each one to text and per-word TSV. */
function images(pdf: string, dir: string, prefix: string) {
  const imageDir = join(BOOK_DIR, dir, 'images')
  const ocrDir = join(BOOK_DIR, dir, 'ocr')
  mkdirSync(imageDir, { recursive: true })
  mkdirSync(ocrDir, { recursive: true })
  run('pdfimages', ['-all', '-p', pdf, join(imageDir, prefix)])
  const files = readdirSync(imageDir).filter((f) => f.startsWith(`${prefix}-`))
  for (const [i, file] of files.entries()) {
    const out = join(ocrDir, file.replace(/\.\w+$/, ''))
    if (existsSync(`${out}.tsv`)) continue
    process.stdout.write(`\rOCR ${dir || 'scan'} ${i + 1}/${files.length}`)
    run('tesseract', [join(imageDir, file), out, '-l', 'deu', 'txt', 'tsv'])
  }
  process.stdout.write('\n')
}

images(scan, '', 'scan')
if (rescan) images(rescan, 'rescan', 'r')

const searchable = join(BOOK_DIR, 'book-searchable.pdf')
if (!existsSync(searchable)) run('ocrmypdf', ['-l', 'deu', '--output-type', 'pdf', '--skip-text', scan, searchable])

const pages = writeQualityReport()
console.log(`${pages.length} pages OCRed, ${pages.filter((p) => p.flagged).length} flagged in .book/quality-report.md`)
if (!existsSync(join(BOOK_DIR, 'page-sources.tsv'))) console.log('Write .book/page-sources.tsv (scan page, tab, best image) before computing weights.')
