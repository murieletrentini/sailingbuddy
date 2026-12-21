import { examWeights } from './examWeights.generated.ts'

/**
 * Prüfungsraster: the plan of the shared Kat. A/D theory exam (GLOSSARY, ADR 0003).
 *
 * Format, from official sources read on 2026-12-21:
 * - asa "Prüfungsform" (https://asa.ch/dienstleistungen/theoriepruefung/pruefungsform/):
 *   Schifffahrt A/D, multiple response, 60 questions, 180 points, at most 15 error points, 50 minutes.
 * - Kanton Zug (https://zg.ch/de/mobilitaet-reisen/schifffahrt/schiffsfuehrer), Kanton Zürich
 *   (https://www.zh.ch/de/mobilitaet/fuehrerausweis-fahren-lernen/fahren-lernen/theoriepruefung.html),
 *   Kanton Thurgau info sheet (Stand November 2025), Kanton Luzern sheet I-17-02.1_006: same figures, on a tablet.
 * - BSV Art. 87 and book Ziff. 703: one theory exam for Kat. A and D, on the content of the book.
 * No official source gives weights per topic: weights are each row's share of the book's pages.
 * The Rhein (Ziff. 903) has its own Hoch-Rhein exam and is left out.
 */
export const EXAM_FORMAT = {
  questions: 60,
  maxPoints: 180,
  maxErrorPoints: 15,
  minutes: 50,
  answers: 'multiple response',
} as const

export type ExamRowStatus = 'open' | 'finished'

export interface ExamRow {
  id: string
  /** German title as the app may show it. */
  title: string
  /** Ziffer prefixes this row covers; a longer prefix in another row wins. */
  ziffern: string[]
  /** What the learner must be able to do. Draft until a sailing instructor reviews it. */
  objectives: string[]
  status: ExamRowStatus
}

export interface WeightedExamRow extends ExamRow {
  pages: number
  /** Percent of the in-scope pages. */
  weight: number
  /** Expected questions out of 60. */
  expectedQuestions: number
}

export const examRowDefinitions: ExamRow[] = [
  {
    id: 'r201-woerterbuch',
    title: 'Seemännisches Wörterbuch',
    ziffern: ['201'],
    objectives: ['Explain the sailing and boating terms used in the rules (e.g. Luv, Lee, achterlich, Steuerbord).'],
    status: 'open',
  },
  {
    id: 'r202-wetter',
    title: 'Material, Wetter und Wind',
    ziffern: ['202', '203', '204'],
    objectives: [
      'Recognise the weather situations and local winds the book describes and what they mean for a boat.',
      'Read storm and strong-wind warnings and the Beaufort scale.',
    ],
    status: 'open',
  },
  {
    id: 'r205-schiffe',
    title: 'Schiffstypen, Schiffsteile und Antrieb',
    ziffern: ['205', '206', '207'],
    objectives: ['Name the types of boats, their parts and kinds of propulsion.'],
    status: 'open',
  },
  {
    id: 'r208-kurse',
    title: 'Segelstellungen und Kurse zum Wind',
    ziffern: ['208'],
    objectives: ['Name the courses to the true wind and the matching sail positions.'],
    status: 'open',
  },
  {
    id: 'r300-grundlagen',
    title: 'Gesetzliche Grundlagen',
    ziffern: ['301', '302', '303'],
    objectives: ['Name the laws and ordinances that govern boating on Swiss waters, national and international.'],
    status: 'open',
  },
  {
    id: 'r401-ausweise',
    title: 'Ausweise und Führerausweis',
    ziffern: ['401', '402', '403', '404', '405'],
    objectives: [
      'State when a Führerausweis is needed, for which category, and the minimum ages.',
      'Know which documents must be carried and when they can be withdrawn.',
    ],
    status: 'open',
  },
  {
    id: 'r406-pflichten',
    title: 'Pflichten von Schiffsführer und Besatzung',
    ziffern: ['406'],
    objectives: ['Describe the duties of the skipper and the crew, including when rules may be departed from in danger.'],
    status: 'open',
  },
  {
    id: 'r407-personenzahl',
    title: 'Personenzahl und Belastung',
    ziffern: ['407'],
    objectives: ['Apply the limits on persons and load and how the load is spread.'],
    status: 'open',
  },
  {
    id: 'r408-umwelt',
    title: 'Gewässer- und Umweltschutz',
    ziffern: ['408', '409'],
    objectives: ['Apply the rules on water protection, noise, smoke, exhaust and fuel.'],
    status: 'open',
  },
  {
    id: 'r410-unfaelle',
    title: 'Hindernisse, Unfälle und Meldepflicht',
    ziffern: ['410', '411'],
    objectives: ['Describe what to do after an accident, about obstacles and sunken boats, and what must be reported.'],
    status: 'open',
  },
  {
    id: 'r412-zulassung',
    title: 'Kennzeichen, Schiffsausweis und Prüfung der Schiffe',
    ziffern: ['412', '413', '414'],
    objectives: ['State which boats need a Kennzeichen and a Schiffsausweis, and how boats are inspected.'],
    status: 'open',
  },
  {
    id: 'r415-versicherung',
    title: 'Versicherung',
    ziffern: ['415'],
    objectives: ['State the insurance a boat needs.'],
    status: 'open',
  },
  {
    id: 'r416-ausruestung',
    title: 'Bau und Ausrüstung',
    ziffern: ['416'],
    objectives: ['List the required equipment of a boat and the construction rules that matter to its skipper.'],
    status: 'open',
  },
  {
    id: 'r417-vermietung',
    title: 'Schiffsvermietung und Veranstaltungen',
    ziffern: ['417', '418'],
    objectives: ['Apply the rules for renting boats and for nautical events.'],
    status: 'open',
  },
  {
    id: 'r419-vortritt',
    title: 'Fahrregeln: Vortritt und Ausweichen',
    ziffern: ['419.3', '419.4', '419.5', '419.6', '419.7', '419.8'],
    objectives: [
      'Decide in a given encounter which boat gives way: by kind of boat, between motor boats and between sailing boats.',
      'State the minimum distances a give-way boat keeps, and how to pass, cross and overtake.',
    ],
    status: 'finished',
  },
  {
    id: 'r419-fahrregeln',
    title: 'Fahrregeln: Allgemeines, Uferzone und besondere Lagen',
    ziffern: ['419'],
    objectives: [
      'Apply the general rules of conduct, the Uferzone rules and the rules for special situations on the water.',
    ],
    status: 'open',
  },
  {
    id: 'r420-fluesse',
    title: 'Fischen, Tauchen, Flüsse, Kanäle und Schleusen',
    ziffern: ['420', '421', '422'],
    objectives: ['Apply the special rules for fishing gear, swimming and diving, rivers, canals and locks.'],
    status: 'open',
  },
  {
    id: 'r501-sichtzeichen',
    title: 'Sichtzeichen: Lichter, Flaggen und Tafeln',
    ziffern: ['501', '502', '503', '504', '505', '506', '507', '508', '509'],
    objectives: ['Describe the kinds of lights, their sectors and when they are shown, and the day signals.'],
    status: 'open',
  },
  {
    id: 'r510-lichterfuehrung',
    title: 'Lichter und Zeichen nach Schiffsart',
    ziffern: ['510', '511', '512', '513', '514', '515', '516', '517', '518', '519', '520', '521', '522'],
    objectives: ['Identify a boat and its situation from the lights or signals it shows, by day and by night.'],
    status: 'open',
  },
  {
    id: 'r523-schallzeichen',
    title: 'Schallzeichen',
    ziffern: ['523'],
    objectives: ['Give and recognise the sound signals, including in poor visibility and distress.'],
    status: 'open',
  },
  {
    id: 'r524-schifffahrtszeichen',
    title: 'Schifffahrtszeichen',
    ziffern: ['524', '525', '526', '527', '528', '529', '530', '531', '532', '533', '534', '535'],
    objectives: ['Recognise the waterway signs and markings and what a boat must do at each.'],
    status: 'open',
  },
  {
    id: 'r536-sturmwarnung',
    title: 'Sturmwarnung und Signalisationen',
    ziffern: ['536', '537'],
    objectives: ['Recognise the storm and strong-wind warning lights and what to do when they flash.'],
    status: 'open',
  },
  {
    id: 'r601-knoten',
    title: 'Knoten und Ankern',
    ziffern: ['601', '602'],
    objectives: ['Name the knots and their use, the anchor types and how to anchor.'],
    status: 'open',
  },
  {
    id: 'r603-navigation',
    title: 'Navigation und Kompass',
    ziffern: ['603'],
    objectives: ['Determine a course and position with chart and compass.'],
    status: 'open',
  },
  {
    id: 'r604-notfaelle',
    title: 'Erste Hilfe und Notfälle',
    ziffern: ['604', '605'],
    objectives: ['Describe first aid on board and what to do in an emergency or damage.'],
    status: 'open',
  },
  {
    id: 'r606-brand',
    title: 'Brandverhütung und -bekämpfung',
    ziffern: ['606'],
    objectives: ['Prevent fire on board and fight it with the right extinguisher.'],
    status: 'open',
  },
  {
    id: 'r700-pruefungen',
    title: 'Führerprüfungen',
    ziffern: ['701', '702', '703', '704', '705', '706'],
    objectives: ['Describe how the theory and practical exams work and the conditions for taking them.'],
    status: 'open',
  },
  {
    id: 'r800-ausland',
    title: 'Ausländische Dokumente und Zoll',
    ziffern: ['801', '802', '803'],
    objectives: ['State which foreign licences are recognised, how foreign boats are marked, and the customs rules.'],
    status: 'open',
  },
  {
    id: 'r901-genfersee',
    title: 'Genfersee',
    ziffern: ['901'],
    objectives: ['Apply the rules on Lake Geneva that differ from the BSV.'],
    status: 'open',
  },
  {
    id: 'r902-bodensee',
    title: 'Bodensee',
    ziffern: ['902'],
    objectives: ['Apply the rules on Lake Constance that differ from the BSV.'],
    status: 'open',
  },
  {
    id: 'r904-langensee-luganersee',
    title: 'Langensee und Luganersee',
    ziffern: ['904'],
    objectives: ['Apply the rules on Lago Maggiore and Lake Lugano that differ from the BSV.'],
    status: 'open',
  },
]

/** The Prüfungsraster with weights from the book's page shares. */
export const examPlan: WeightedExamRow[] = examRowDefinitions.map((row) => {
  const w = examWeights[row.id] ?? { pages: 0, weight: 0, expectedQuestions: 0 }
  return { ...row, ...w }
})

export const findExamRow = (id: string) => examPlan.find((r) => r.id === id)
