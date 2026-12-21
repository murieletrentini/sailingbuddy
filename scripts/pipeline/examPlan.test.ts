import { describe, expect, it } from 'vitest'
import { examRows, pageShares } from './examPlan.ts'

// Page texts as the OCR gives them: margin markers at the start of a line, cross-references inline.
const index = 'Stichwortverzeichnis\nAnker, 604\nVortritt, 419.4'
const p201 = 'Ziff. 201 | Wörterbuch\nAbdrift: seitliches Abtreiben'
const p201b = 'Backbord: linke Seite\nBug: vorderer Teil'
const p405 = 'Ziff. 405 | Führerausweis\nText'
const p419 = 'Ziff. 419\nFahrregeln\nziff. 419.4\nAuszug (siehe Ziff. 517) und\nZiff. 902.5);\nmehr Text'
const p419b = 'Ziff. 419.7\nSegelschiffe\nZiff. 405.2\nRückverweis\nZiff. 902.5\nVorverweis zum Bodensee'
const p420 = 'Ende der Fahrregeln\nZiff. 420\nStillliegen'
const p501 = 'Ziff. 501\nSichtzeichen'

describe('page shares per Ziffer', () => {
  it('counts pages before the first chapter start for no group', () => {
    expect(pageShares([index, p201])).toEqual(new Map([['201', 1]]))
  })

  it('counts a page without a marker for the group it continues', () => {
    expect(pageShares([p201, p201b])).toEqual(new Map([['201', 2]]))
  })

  it('ignores inline references, references followed by punctuation, and references back or far ahead', () => {
    expect(pageShares([p405, p419, p419b])).toEqual(
      new Map([
        ['405', 1],
        ['419', 0.5],
        ['419.4', 0.5],
        ['419.7', 1],
      ]),
    )
  })

  it('splits a page that opens with text between the group it continues and the group that starts on it', () => {
    expect(pageShares([p419b, p420])).toEqual(
      new Map([
        ['419.7', 1.5],
        ['420', 0.5],
      ]),
    )
  })

  it('accepts the start of the next Kapitel but not a jump further ahead', () => {
    expect(pageShares([p420, p501])).toEqual(
      new Map([
        ['420', 1],
        ['501', 1],
      ]),
    )
  })
})

describe('exam rows', () => {
  it('weights each row by its share of in-scope pages and scales it to 60 questions', () => {
    const shares = new Map([
      ['201', 2],
      ['419', 0.5],
      ['419.4', 0.5],
      ['903.1', 1],
    ])
    const rows = [
      { id: 'woerter', ziffern: ['201'] },
      { id: 'vortritt', ziffern: ['419.3', '419.4'] },
      { id: 'fahrregeln', ziffern: ['419'] },
    ]
    expect(examRows(shares, rows)).toEqual([
      { id: 'woerter', pages: 2, weight: 66.7, expectedQuestions: 40 },
      { id: 'vortritt', pages: 0.5, weight: 16.7, expectedQuestions: 10 },
      { id: 'fahrregeln', pages: 0.5, weight: 16.7, expectedQuestions: 10 },
    ])
  })

  it('gives a Ziffer to the row with the longest matching prefix, not to a longer number with the same digits', () => {
    const shares = new Map([
      ['419.1', 1],
      ['419.10', 1],
    ])
    const rows = [
      { id: 'eins', ziffern: ['419.1'] },
      { id: 'rest', ziffern: ['419'] },
    ]
    expect(examRows(shares, rows).map((r) => [r.id, r.pages])).toEqual([
      ['eins', 1],
      ['rest', 1],
    ])
  })
})
