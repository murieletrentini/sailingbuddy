import type { Fact } from './fact.ts'
import { fahrregelnFacts } from './fahrregeln.ts'

/** Faktenregister: every Fakt of every Kapitel. */
export const factRegister: Fact[] = [...fahrregelnFacts]

export const findFact = (id: string) => factRegister.find((f) => f.id === id)
