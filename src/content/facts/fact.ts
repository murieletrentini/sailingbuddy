/** Fakt: one checkable statement from the book, in our own words (GLOSSARY, ADR 0003). */

/** Who the rule is about: motor boats (A), sailing boats (D) or both. It never hides content. */
export type FactCategory = 'both' | 'A' | 'D'

/** Only verified Fakten may be taught or tested. Any open question means needs-info. */
export type FactStatus = 'draft' | 'verified' | 'needs-info'

/** Result of comparing the book with the BSV. */
export type CheckResult = 'match' | 'mismatch' | 'gap' | 'unchecked'

export interface Fact {
  /** Stable id, e.g. 'vortritt.419-7.a'; never reused once published. */
  id: string
  /** One statement, in English, in our own words. */
  claim: string
  /** Conditions that must hold for the claim. */
  when?: string[]
  /** Exceptions, as Fakt ids where possible. */
  except?: string[]
  /** For a Fakt that follows from others. */
  derivedFrom?: string[]
  note?: string
  category: FactCategory
  source: {
    /** Ziffer and printed page of the book; scan is the local page image it was read from. */
    book: { ziffer: string; page: number; scan: string; reading: string }
    bsv: { art: string; abs?: number; bst?: string; ziff?: number }
  }
  check: { result: CheckResult; note?: string }
  status: FactStatus
  /** Why this Fakt is recorded but not taught; no Schritt or Frage may cite it. */
  notTaught?: string
  /** Open points for the user. */
  questions?: string[]
}
