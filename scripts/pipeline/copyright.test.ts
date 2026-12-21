import { describe, expect, it } from 'vitest'
import { fingerprints, sharedSequences } from './copyright.ts'

// Stand-in for the book: a text we wrote ourselves, never book content.
const source = `Der Leuchtturm am Hafen blinkt in der Nacht drei-
mal kurz, damit die Fischer sicher nach Hause finden und keiner auf die Steine läuft.`

describe('copyright guard', () => {
  const book = fingerprints(source)

  it('reports the whole word run (8 or more words) our content shares with the source', () => {
    const ours = 'Merke: damit die Fischer sicher nach Hause finden und keiner verloren geht.'
    expect(sharedSequences(ours, book)).toEqual(['damit die fischer sicher nach hause finden und keiner'])
  })

  it('ignores case, punctuation and words split across OCR lines', () => {
    const ours = 'Am Hafen blinkt (in der Nacht) DREIMAL kurz, damit es alle sehen.'
    expect(sharedSequences(ours, book)).toEqual(['am hafen blinkt in der nacht dreimal kurz damit'])
  })

  it('allows sequences shorter than 8 words', () => {
    const ours = 'Der Leuchtturm am Hafen blinkt in der Bucht.'
    expect(sharedSequences(ours, book)).toEqual([])
  })

  it('cannot be read back: fingerprints contain no words of the source', () => {
    const all = [...book].join(' ')
    expect(all).not.toMatch(/leuchtturm|fischer|hafen/i)
  })
})
