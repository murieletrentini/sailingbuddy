import type { Scene } from '../scene/scene.ts'
import type { Answer, Chapter, Question, Step } from './course.ts'

/**
 * Kapitel «Fahrregeln» (book Ziff. 419), pilot: the Vortritt rules of Ziff. 419.3 to 419.8.
 * Every Schritt and Antwort cites Fakten from the Faktenregister (ADR 0003); the text is our own wording (ADR 0002).
 * Fragen -q run in the Lektion; Fragen -w are reworded ones that only appear in Wiederholungen, one per Fakt.
 */

const ROW = 'r419-vortritt'
const WORDS_ROW = 'r201-woerterbuch'

/** Fakt ids of the pilot, by their Ziffer letter. */
const V = (key: string) => `vortritt.419-${key}`
const VORRANGSCHIFF = 'begriffe.201.vorrangschiff'
const LUV = 'begriffe.201.luv'
const SEGELSCHIFF = 'begriffe.201.segelschiff'

const right = (text: string, ...factIds: string[]): Answer => ({ text, right: true, factIds })
/** A wrong answer: the Fakt it is confused with, then the Fakten that prove it false. */
const wrong = (text: string, confusedWith: string, ...factIds: string[]): Answer => ({ text, right: false, confusedWith, factIds })

const frage = (id: string, text: string, answers: Answer[], extra: Partial<Question> = {}): Question => ({ id, text, answers, examRow: ROW, ...extra })

const step = (id: string, text: string, factIds: string[], scene?: Scene): Step => ({ id, text, factIds, scene })

// Szenen: 100 × 100 units, north up. Boats move from → (via) → to.

const motorVsGueter: Scene = {
  alt: 'Ein Motorboot und ein Güterschiff kreuzen sich. Das Motorboot weicht aus und fährt hinter dem Güterschiff durch.',
  boats: [
    { id: 'g', kind: 'gueterschiff', from: { x: 86, y: 40 }, to: { x: 16, y: 40 } },
    { id: 'm', kind: 'motor', from: { x: 50, y: 94 }, via: { x: 60, y: 62 }, to: { x: 78, y: 12 } },
  ],
  givesWay: 'm',
  factId: V('4.b'),
}

const sailVsFischer: Scene = {
  alt: 'Ein Segelschiff trifft auf einen Berufsfischer, der seine Fischereizeichen zeigt. Das Segelschiff weicht aus.',
  windTowards: 90,
  boats: [
    { id: 'f', kind: 'fischer', label: 'Berufsfischer mit Zeichen', from: { x: 50, y: 30 }, to: { x: 56, y: 30 } },
    { id: 's', kind: 'sail', sail: 'steuerbord', from: { x: 50, y: 92 }, via: { x: 30, y: 50 }, to: { x: 34, y: 10 } },
  ],
  givesWay: 's',
  factId: V('4.c'),
}

const motorVsSail: Scene = {
  alt: 'Ein Motorboot und ein Segelschiff kreuzen sich. Das Motorboot weicht dem Segelschiff aus.',
  windTowards: 180,
  boats: [
    { id: 's', kind: 'sail', sail: 'backbord', from: { x: 86, y: 45 }, to: { x: 14, y: 45 } },
    { id: 'm', kind: 'motor', from: { x: 45, y: 94 }, via: { x: 60, y: 64 }, to: { x: 80, y: 14 } },
  ],
  givesWay: 'm',
  factId: V('4.d'),
}

const rowVsSail: Scene = {
  alt: 'Ein Ruderboot und ein Segelschiff kommen sich nahe. Das Ruderboot weicht dem Segelschiff aus.',
  windTowards: 180,
  boats: [
    { id: 's', kind: 'sail', sail: 'backbord', from: { x: 86, y: 50 }, to: { x: 14, y: 50 } },
    { id: 'r', kind: 'row', from: { x: 40, y: 90 }, via: { x: 46, y: 70 }, to: { x: 62, y: 66 } },
  ],
  givesWay: 'r',
  factId: V('4.e2'),
}

const motorVsRow: Scene = {
  alt: 'Ein Motorboot nähert sich einem Ruderboot. Das Motorboot weicht aus.',
  boats: [
    { id: 'r', kind: 'row', from: { x: 20, y: 50 }, to: { x: 60, y: 50 } },
    { id: 'm', kind: 'motor', from: { x: 50, y: 94 }, via: { x: 74, y: 64 }, to: { x: 80, y: 14 } },
  ],
  givesWay: 'm',
  factId: V('4.e'),
}

const boardVsRow: Scene = {
  alt: 'Ein Segelbrett und ein Ruderboot kommen sich nahe. Das Segelbrett weicht aus.',
  windTowards: 180,
  boats: [
    { id: 'r', kind: 'row', from: { x: 80, y: 50 }, to: { x: 30, y: 50 } },
    { id: 'b', kind: 'segelbrett', sail: 'steuerbord', from: { x: 20, y: 70 }, via: { x: 40, y: 76 }, to: { x: 88, y: 70 } },
  ],
  givesWay: 'b',
  factId: V('4.f'),
}

const motorVsSchlepp: Scene = {
  alt: 'Ein Schleppverband und ein Motorboot kreuzen sich. Der Schleppverband gilt als Vorrangschiff, das Motorboot weicht aus.',
  boats: [
    { id: 'v', kind: 'schleppverband', from: { x: 86, y: 40 }, to: { x: 30, y: 40 } },
    { id: 'm', kind: 'motor', from: { x: 50, y: 94 }, via: { x: 70, y: 66 }, to: { x: 86, y: 20 } },
  ],
  givesWay: 'm',
  factId: V('4.g'),
}

const sailVsKursschiff: Scene = {
  alt: 'Ein Kursschiff fährt auf ein Segelschiff zu. Das Segelschiff weicht aus und macht den Weg frei.',
  windTowards: 90,
  boats: [
    { id: 'k', kind: 'kursschiff', from: { x: 50, y: 88 }, to: { x: 50, y: 20 } },
    { id: 's', kind: 'sail', sail: 'steuerbord', from: { x: 50, y: 30 }, via: { x: 50, y: 22 }, to: { x: 84, y: 18 } },
  ],
  givesWay: 's',
  factId: V('4.a'),
}

const clearAhead: Scene = {
  alt: 'Ein Vorrangschiff nähert sich. Das Motorboot in seiner Fahrtrichtung fährt rechtzeitig zur Seite.',
  boats: [
    { id: 'k', kind: 'kursschiff', label: 'Vorrangschiff', from: { x: 50, y: 88 }, to: { x: 50, y: 18 } },
    { id: 'm', kind: 'motor', from: { x: 50, y: 40 }, via: { x: 62, y: 38 }, to: { x: 88, y: 42 } },
  ],
  givesWay: 'm',
  factId: V('4.i'),
}

const kursVsVorrang: Scene = {
  alt: 'Ein Kursschiff und ein anderes Vorrangschiff kreuzen sich. Das andere Vorrangschiff weicht dem Kursschiff aus.',
  boats: [
    { id: 'k', kind: 'kursschiff', from: { x: 86, y: 40 }, to: { x: 16, y: 40 } },
    { id: 'o', kind: 'kursschiff', label: 'Vorrangschiff', from: { x: 45, y: 88 }, via: { x: 60, y: 62 }, to: { x: 84, y: 18 } },
  ],
  givesWay: 'o',
  factId: V('4.h'),
}

const blueLight: Scene = {
  alt: 'Ein Schiff der Überwachungsbehörden mit blauem Blinklicht kreuzt den Weg eines Kursschiffs. Auch das Kursschiff weicht aus.',
  boats: [
    { id: 'p', kind: 'motor', label: 'blaues Blinklicht', from: { x: 82, y: 45 }, to: { x: 18, y: 45 } },
    { id: 'k', kind: 'kursschiff', from: { x: 50, y: 88 }, via: { x: 56, y: 68 }, to: { x: 62, y: 60 } },
  ],
  givesWay: 'k',
  factId: V('3.a'),
}

const crossing: Scene = {
  alt: 'Zwei Motorboote kreuzen sich. Boot A sieht Boot B an seiner Steuerbordseite und weicht aus, indem es hinter B durchfährt.',
  boats: [
    { id: 'b', kind: 'motor', label: 'B', from: { x: 92, y: 42 }, to: { x: 8, y: 42 } },
    { id: 'a', kind: 'motor', label: 'A', from: { x: 45, y: 94 }, via: { x: 58, y: 62 }, to: { x: 80, y: 14 } },
  ],
  givesWay: 'a',
  factId: V('5.a'),
}

const headOn: Scene = {
  alt: 'Zwei Motorboote fahren aufeinander zu. Beide halten nach Steuerbord und fahren Backbord an Backbord aneinander vorbei.',
  boats: [
    { id: 'a', kind: 'motor', label: 'A', from: { x: 47, y: 90 }, via: { x: 56, y: 55 }, to: { x: 56, y: 12 } },
    { id: 'b', kind: 'motor', label: 'B', from: { x: 53, y: 12 }, via: { x: 44, y: 45 }, to: { x: 44, y: 90 } },
  ],
  factId: V('5.b'),
}

const overtaking: Scene = {
  alt: 'Boot A kommt von hinten an Boot B heran und überholt. A weicht aus.',
  boats: [
    { id: 'b', kind: 'motor', label: 'B', from: { x: 50, y: 60 }, to: { x: 50, y: 40 } },
    { id: 'a', kind: 'motor', label: 'A', from: { x: 50, y: 92 }, via: { x: 66, y: 50 }, to: { x: 54, y: 12 } },
  ],
  givesWay: 'a',
  factId: V('6.a'),
}

const kursOvertakes: Scene = {
  alt: 'Ein Kursschiff überholt ein Motorboot. Weil das Kursschiff ein Vorrangschiff ist, weicht das Motorboot aus.',
  boats: [
    { id: 'k', kind: 'kursschiff', from: { x: 50, y: 88 }, to: { x: 50, y: 18 } },
    { id: 'm', kind: 'motor', from: { x: 50, y: 55 }, via: { x: 62, y: 46 }, to: { x: 74, y: 36 } },
  ],
  givesWay: 'm',
  factId: V('4.a'),
}

const luvSide: Scene = {
  alt: 'Ein Segelschiff mit dem Grosssegel auf der Steuerbordseite. Der Wind kommt von Backbord, das ist seine Luvseite.',
  windTowards: 180,
  boats: [{ id: 's', kind: 'sail', sail: 'steuerbord', from: { x: 12, y: 50 }, to: { x: 88, y: 50 } }],
}

const differentSides: Scene = {
  alt: 'Zwei Segelschiffe nähern sich. A hat den Wind von Backbord, B von Steuerbord. A weicht aus.',
  windTowards: 180,
  boats: [
    { id: 'a', kind: 'sail', label: 'A', sail: 'steuerbord', from: { x: 8, y: 52 }, via: { x: 46, y: 64 }, to: { x: 90, y: 58 } },
    { id: 'b', kind: 'sail', label: 'B', sail: 'backbord', from: { x: 92, y: 50 }, to: { x: 10, y: 50 } },
  ],
  givesWay: 'a',
  factId: V('7.a'),
}

const sameSide: Scene = {
  alt: 'Zwei Segelschiffe mit dem Wind von derselben Seite kommen von links und steuern in spitzem Winkel aufeinander zu. A ist weiter in Luv und weicht gegen den Wind aus, weg von B.',
  windTowards: 180,
  boats: [
    // Both come from the left towards the same point; A, further to Luv, turns up towards the wind, away from B, which holds its course.
    { id: 'a', kind: 'sail', label: 'A', sail: 'steuerbord', from: { x: 8, y: 40 }, via: { x: 28, y: 46 }, to: { x: 72, y: 14 } },
    { id: 'b', kind: 'sail', label: 'B', sail: 'steuerbord', from: { x: 8, y: 72 }, to: { x: 92, y: 48 } },
  ],
  givesWay: 'a',
  factId: V('7.b'),
}

const asternOfFischer: Scene = {
  alt: 'Ein Motorboot fährt mit grossem Abstand hinter einem Berufsfischer mit Fischereizeichen durch.',
  boats: [
    { id: 'f', kind: 'fischer', label: 'Berufsfischer', from: { x: 50, y: 40 }, to: { x: 50, y: 28 } },
    { id: 'm', kind: 'motor', from: { x: 84, y: 84 }, via: { x: 50, y: 88 }, to: { x: 16, y: 84 } },
  ],
  givesWay: 'm',
  factId: V('8.c'),
}

/** A still picture for a Frage: each boat a little way along its first course, before anyone gives way, no highlight. */
export const still = (scene: Scene, alt: string): Scene => ({
  ...scene,
  alt,
  givesWay: undefined,
  factId: undefined,
  boats: scene.boats.map(({ via, ...b }) => {
    const aim = via ?? b.to
    const share = (0.3 * Math.hypot(b.to.x - b.from.x, b.to.y - b.from.y)) / Math.hypot(aim.x - b.from.x, aim.y - b.from.y)
    return { ...b, to: { x: b.from.x + (aim.x - b.from.x) * share, y: b.from.y + (aim.y - b.from.y) * share } }
  }),
})

export const fahrregeln: Chapter = {
  id: '1',
  title: 'Fahrregeln',
  lessons: [
    {
      id: '1.2',
      title: 'Wer weicht wem aus?',
      steps: [
        step('1.2-s1', 'Begegnen sich zwei Schiffe, oder überholt eines das andere, entscheidet zuerst die Art der Schiffe darüber, wer ausweichen muss. Dafür gibt es eine feste Rangfolge.', [V('4.scope')]),
        step('1.2-s2', 'Zuoberst stehen die Vorrangschiffe: Alle anderen weichen ihnen aus. Danach folgen die Güterschiffe. Ihnen weicht jedes Schiff aus, das kein Vorrangschiff ist.', [V('4.a'), V('4.b')], motorVsGueter),
        step('1.2-s3', 'Als Nächstes kommen Berufsfischer, die ihre Fischereizeichen zeigen. Wer weder Vorrang- noch Güterschiff ist, weicht ihnen aus – auch ein Segelschiff.', [V('4.c')], sailVsFischer),
        step('1.2-s4', 'Dann die Segelschiffe: Ihnen weichen alle aus, die in der Rangfolge tiefer stehen, zum Beispiel Motorboote.', [V('4.d')], motorVsSail),
        step('1.2-s5', 'Ruderbooten weicht jedes Schiff mit Maschinenantrieb aus. Einem Segelschiff unter Segeln weicht dagegen das Ruderboot aus. Läuft beim Segelschiff der Motor, zählt es als Schiff mit Maschinenantrieb, auch mit gesetzten Segeln: Dann weicht es dem Ruderboot aus.', [V('4.e'), V('4.e2'), SEGELSCHIFF], rowVsSail),
        step('1.2-s6', 'Ganz unten stehen Segelbretter und Drachensegelbretter. Sie weichen allen anderen Schiffen aus.', [V('4.f')], boardVsRow),
        step('1.2-s7', 'Verbände zählen wie Schiffe einer Stufe: Ein Schleppverband zählt als Vorrangschiff, ein Schubverband als Güterschiff.', [V('4.g')], motorVsSchlepp),
      ],
      questions: [
        frage('1.2-q1', 'Welche dieser Schiffe müssen einem Güterschiff ausweichen?', [
          right('Ein Motorboot', V('4.b')),
          wrong('Ein Vorrangschiff', V('4.a'), V('4.b')),
          right('Ein Segelschiff unter Segeln', V('4.b')),
        ]),
        frage('1.2-q2', 'Ein Berufsfischer zeigt seine Fischereizeichen. Wer muss ihm ausweichen?', [
          wrong('Ein Güterschiff', V('4.b'), V('4.c')),
          wrong('Ein Vorrangschiff', V('4.a'), V('4.c')),
          right('Ein Segelschiff unter Segeln', V('4.c')),
        ]),
        frage('1.2-q3', 'Ein Segelschiff ist unter Segeln unterwegs, sein Motor ist aus. Wer muss ihm ausweichen?', [
          wrong('Ein Berufsfischer mit Fischereizeichen', V('4.c'), V('4.d')),
          right('Ein Motorboot', V('4.d')),
          right('Ein Ruderboot', V('4.e2')),
        ]),
        frage('1.2-q4', 'Ein Motorboot nähert sich einem Ruderboot. Was gilt?', [
          wrong('Es zählt, wer das andere an Steuerbord hat', V('5.a'), V('4.e')),
          right('Das Motorboot weicht aus', V('4.e')),
          wrong('Beide halten nach Steuerbord', V('5.b'), V('4.e')),
        ], { scene: still(motorVsRow, 'Ein Motorboot nähert sich einem Ruderboot.') }),
        frage('1.2-q5', 'Ein Segelbrett kommt einem anderen Schiff nahe. Was gilt?', [
          right('Es weicht einem Ruderboot aus', V('4.f')),
          wrong('Es steht in der Rangfolge auf der Stufe der Segelschiffe', V('4.d'), V('4.f')),
          right('Es weicht einem Motorboot aus', V('4.f')),
        ]),
        frage('1.2-q6', 'Ausserhalb des Bodensees: Wie zählen Verbände, wenn es ums Ausweichen geht?', [
          right('Ein Schubverband zählt als Güterschiff', V('4.g')),
          wrong('Ein Schleppverband zählt als Güterschiff', V('4.g'), V('4.g')),
          wrong('Ein Schubverband zählt als gewöhnliches Motorschiff', V('5.a'), V('4.g')),
        ]),
        frage('1.2-q7', 'Wann gilt die Rangfolge nach der Art der Schiffe?', [
          right('Wenn sich zwei Schiffe begegnen', V('4.scope')),
          right('Wenn ein Schiff ein anderes überholt', V('4.scope')),
          wrong('Erst wenn ein Zusammenstoss droht', V('5.a'), V('4.scope')),
        ]),
        frage('1.2-q8', 'Ein Segelschiff hat die Segel gesetzt, fährt aber unter Motor. Es nähert sich einem Ruderboot. Was gilt?', [
          right('Das Segelschiff zählt als Schiff mit Maschinenantrieb', SEGELSCHIFF),
          wrong('Es zählt, wer das andere an Steuerbord hat', V('5.a'), V('4.e')),
          right('Das Segelschiff weicht dem Ruderboot aus', V('4.e'), SEGELSCHIFF),
        ]),
      ],
      reviewQuestions: [
        frage('1.2-w1', 'Ein Motorboot und ein Segelschiff unter Segeln begegnen sich. Wonach richtet sich, wer ausweicht?', [
          wrong('Danach, wer langsamer fährt', V('6.a'), V('4.scope')),
          wrong('Danach, wer das andere an Steuerbord hat', V('5.a'), V('4.scope')),
          right('Nach der Rangfolge der Schiffsarten', V('4.scope')),
        ]),
        frage('1.2-w2', 'Dein Motorboot und ein Güterschiff kreuzen sich. Was tust du?', [
          wrong('Ich halte Kurs, falls ich von Steuerbord komme', V('5.a'), V('4.b')),
          right('Ich weiche dem Güterschiff aus', V('4.b')),
          wrong('Ich halte Kurs, falls ich schneller bin', V('6.a'), V('4.b')),
        ], { scene: still(motorVsGueter, 'Ein Motorboot und ein Güterschiff, deren Kurse sich kreuzen.') }),
        frage('1.2-w3', 'Du bist unter Segeln unterwegs und kommst einem Berufsfischer mit Fischereizeichen nahe. Was gilt?', [
          right('Ich weiche ihm aus', V('4.c')),
          right('Auch ein Motorboot müsste ihm ausweichen', V('4.c')),
          wrong('Auch ein Vorrangschiff müsste ihm ausweichen', V('4.a'), V('4.c')),
        ], { scene: still(sailVsFischer, 'Ein Segelschiff kommt einem Berufsfischer mit Fischereizeichen nahe.') }),
        frage('1.2-w4', 'Vor wem hat ein Segelschiff unter Segeln Vortritt?', [
          wrong('Vor einem Güterschiff', V('4.b'), V('4.d')),
          right('Vor einem Motorboot', V('4.d')),
          wrong('Vor einem Vorrangschiff', V('4.a'), V('4.d')),
        ]),
        frage('1.2-w5', 'Du ruderst. Wer muss deinem Ruderboot ausweichen?', [
          wrong('Ein Berufsfischer mit Fischereizeichen', V('4.c'), V('4.e')),
          right('Ein Motorboot', V('4.e')),
          right('Ein Segelschiff, das unter Motor fährt', V('4.e'), SEGELSCHIFF),
        ]),
        frage('1.2-w6', 'Du ruderst und näherst dich einem Segelschiff. Es fährt unter Segeln, der Motor ist aus. Was tust du?', [
          wrong('Ich halte Kurs, Ruderboote haben Vortritt', V('4.e'), V('4.e2')),
          wrong('Ich halte Kurs, falls ich von Steuerbord komme', V('5.a'), V('4.e2')),
          right('Ich weiche dem Segelschiff aus', V('4.e2')),
        ], { scene: still(rowVsSail, 'Ein Ruderboot und ein Segelschiff kommen sich nahe.') }),
        frage('1.2-w7', 'Ein Drachensegelbrett und ein Motorboot kommen sich nahe. Was gilt?', [
          wrong('Das Motorboot weicht aus, wie bei einem Segelschiff', V('4.d'), V('4.f')),
          right('Das Drachensegelbrett weicht aus', V('4.f')),
          wrong('Es zählt, von welcher Seite der Wind kommt', V('7.a'), V('4.f')),
        ]),
        frage('1.2-w8', 'Ausserhalb des Bodensees: Dein Motorboot kreuzt den Weg eines Schleppverbands. Was gilt?', [
          right('Der Verband zählt als Vorrangschiff', V('4.g')),
          wrong('Ein Güterschiff hätte Vortritt vor dem Verband', V('4.b'), V('4.g')),
          right('Mein Motorboot weicht dem Verband aus', V('4.g')),
        ], { scene: still(motorVsSchlepp, 'Ein Motorboot und ein Schleppverband, deren Kurse sich kreuzen.') }),
        frage('1.2-w9', 'Wann zählt ein Segelschiff beim Ausweichen als Schiff mit Maschinenantrieb?', [
          wrong('Wenn ein Motor eingebaut, aber ausgeschaltet ist', V('4.d'), SEGELSCHIFF),
          right('Wenn es mit gesetzten Segeln unter Motor fährt', SEGELSCHIFF),
          right('Wenn es ohne gesetzte Segel unter Motor fährt', SEGELSCHIFF),
        ]),
      ],
    },
    {
      id: '1.3',
      title: 'Vorrangschiffe und Überwachung',
      steps: [
        step('1.3-s1', 'Vorrangschiffe sind Kursschiffe und andere Fahrgastschiffe, denen die Behörde den Vorrang gegeben hat. Ihnen weichen alle anderen Schiffe aus.', [VORRANGSCHIFF, V('4.a')], sailVsKursschiff),
        step('1.3-s2', 'Kommt ein Vorrangschiff näher, machst du ihm rechtzeitig die Wasserfläche in seiner Fahrtrichtung frei.', [V('4.i')], clearAhead),
        step('1.3-s3', 'Begegnen sich zwei Vorrangschiffe, hat das Kursschiff immer den Vortritt.', [V('4.h')], kursVsVorrang),
        step('1.3-s4', 'Noch vor der Rangfolge steht ein Schiff der Überwachungsbehörden mit blauem Blinklicht oder seinen besonderen Schallzeichen: Jedes Schiff weicht ihm aus, wenn nötig langsamer oder bis zum Stillstand.', [V('3.a'), V('4.scope')], blueLight),
      ],
      questions: [
        frage('1.3-q1', 'Welche dieser Schiffe sind Vorrangschiffe?', [
          wrong('Ein Güterschiff mit voller Ladung', V('4.b'), VORRANGSCHIFF),
          right('Ein Kursschiff', VORRANGSCHIFF),
          right('Ein Fahrgastschiff mit behördlichem Vorrang', VORRANGSCHIFF),
        ], { examRow: WORDS_ROW }),
        frage('1.3-q2', 'Ein Kursschiff kommt auf dein Segelschiff zu, du fährst unter Segeln. Was tust du?', [
          right('Ich mache die Wasserfläche vor ihm frei', V('4.i')),
          wrong('Ich halte Kurs, Segelschiffe haben Vortritt', V('4.d'), V('4.a')),
          right('Ich weiche dem Kursschiff aus', V('4.a')),
        ], { scene: still(sailVsKursschiff, 'Ein Kursschiff fährt auf ein Segelschiff zu.') }),
        frage('1.3-q3', 'Ein Kursschiff und ein anderes Vorrangschiff kreuzen sich. Was gilt?', [
          right('Das Kursschiff hat Vortritt', V('4.h')),
          wrong('Es zählt, wer das andere an Steuerbord hat', V('5.a'), V('4.h')),
          wrong('Das grössere Schiff hat Vortritt', V('4.b'), V('4.h')),
        ]),
        frage('1.3-q4', 'Ein Schiff der Überwachungsbehörden zeigt blaues Blinklicht und kreuzt den Weg eines Kursschiffs. Was gilt?', [
          right('Das Kursschiff weicht aus', V('3.a')),
          right('Das Kursschiff hält an, wenn es nötig ist', V('3.a')),
          wrong('Das Blinklicht zählt erst zusammen mit Schallzeichen', V('3.a'), V('3.a')),
        ]),
      ],
      reviewQuestions: [
        frage('1.3-w1', 'Du segelst. Ein Schiff der Überwachungsbehörden gibt seine besonderen Schallzeichen. Was gilt?', [
          wrong('Es zählt, von welcher Seite der Wind kommt', V('7.a'), V('3.a')),
          right('Ich weiche ihm aus', V('3.a')),
          right('Auch ein Vorrangschiff müsste ihm ausweichen', V('3.a')),
        ]),
        frage('1.3-w2', 'Welche dieser Schiffe müssen einem Vorrangschiff ausweichen?', [
          right('Ein Güterschiff', V('4.a')),
          wrong('Ein Behördenschiff mit blauem Blinklicht', V('4.a'), V('3.a')),
          right('Ein Berufsfischer mit Fischereizeichen', V('4.a')),
        ]),
        frage('1.3-w3', 'Ein Vorrangschiff kommt näher, und dein Motorboot liegt genau in seiner Fahrtrichtung. Was tust du?', [
          wrong('Ich warte, bis es mir ein Zeichen gibt', V('5.c'), V('4.i')),
          wrong('Ich fahre in seiner Richtung vor ihm her', V('6.a'), V('4.i')),
          right('Ich fahre aus seiner Fahrtrichtung weg', V('4.i')),
        ]),
        frage('1.3-w4', 'Ein Kursschiff trifft auf ein Fahrgastschiff, dem die Behörde den Vorrang gegeben hat. Was gilt?', [
          wrong('Beide halten nach Steuerbord', V('5.b'), V('4.h')),
          right('Das Kursschiff hat Vortritt, auch von Backbord her', V('4.h')),
          wrong('Vortritt hat, wer mehr Fahrgäste an Bord hat', VORRANGSCHIFF, V('4.h')),
        ], { scene: still(kursVsVorrang, 'Ein Kursschiff und ein anderes Vorrangschiff, deren Kurse sich kreuzen.') }),
        frage('1.3-w5', 'Ein Fahrgastschiff fährt ausserhalb des Kursverkehrs. Was macht es zum Vorrangschiff?', [
          right('Der Entscheid der zuständigen Behörde', VORRANGSCHIFF),
          wrong('Seine Grösse und sein Gewicht', V('4.b'), VORRANGSCHIFF),
          wrong('Die Fahrgäste, die es an Bord hat', VORRANGSCHIFF, VORRANGSCHIFF),
        ], { examRow: WORDS_ROW }),
      ],
    },
    {
      id: '1.4',
      title: 'Motorschiffe kreuzen und begegnen',
      steps: [
        step('1.4-s1', 'Zwei Motorboote, und keines muss nach der Rangfolge ausweichen: Kreuzen sich ihre Kurse so, dass sie zusammenstossen könnten, weicht das Boot aus, welches das andere an seiner Steuerbordseite hat.', [V('5.a')], crossing),
        step('1.4-s2', 'Fahren zwei Motorboote genau oder fast genau aufeinander zu, halten beide nach Steuerbord. So fahren sie Backbord an Backbord aneinander vorbei. Bist du unsicher, ob es so eine Lage ist, gehst du davon aus.', [V('5.b')], headOn),
        step('1.4-s3', 'In besonderen Lagen, vor allem beim Anlegen, darfst du verlangen, Steuerbord an Steuerbord zu passieren – aber nur, wenn das gefahrlos geht. Du gibst dazu «zwei kurze Töne». Das andere Boot antwortet gleich und lässt dir an seiner Steuerbordseite Platz.', [V('5.c')]),
      ],
      questions: [
        frage('1.4-q1', 'Die Kurse der Motorboote A und B kreuzen sich, und ein Zusammenstoss droht. A hat B an seiner Steuerbordseite. Was gilt?', [
          right('Boot A weicht aus', V('5.a')),
          wrong('Beide halten nach Steuerbord', V('5.b'), V('5.a')),
          wrong('Es zählt, welches Boot schneller ist', V('6.a'), V('5.a')),
        ], { scene: still(crossing, 'Zwei Motorboote A und B, deren Kurse sich kreuzen. B ist rechts von A.') }),
        frage('1.4-q2', 'Zwei Motorboote fahren genau aufeinander zu, und ein Zusammenstoss droht. Was gilt?', [
          wrong('Das langsamere Boot hält seinen Kurs', V('6.a'), V('5.b')),
          right('Beide halten nach Steuerbord', V('5.b')),
          wrong('Sie passieren sich Steuerbord an Steuerbord', V('5.c'), V('5.b')),
        ]),
        frage('1.4-q3', 'Ein Zusammenstoss mit einem anderen Motorboot droht. Du bist unsicher, ob ihr genau aufeinander zufahrt. Was gilt für dein Motorboot?', [
          wrong('Ich behandle die Lage als Kreuzen der Kurse', V('5.a'), V('5.b')),
          right('Ich gehe von entgegengesetzten Kursen aus', V('5.b')),
          right('Ich halte nach Steuerbord', V('5.b')),
        ]),
        frage('1.4-q4', 'Beim Anlegen möchtest du ein entgegenkommendes Motorboot Steuerbord an Steuerbord passieren. Was gilt?', [
          right('Ich darf das verlangen, wenn es gefahrlos geht', V('5.c')),
          wrong('Ich verlange es mit einem langen Ton', V('5.c'), V('5.c')),
          right('Das andere Boot antwortet mit demselben Zeichen', V('5.c')),
        ]),
      ],
      reviewQuestions: [
        frage('1.4-w1', 'Dein Motorboot kreuzt den Kurs eines anderen Motorboots, und ein Zusammenstoss droht. Wann weichst du aus?', [
          wrong('Wenn das andere an meiner Backbordseite ist', V('7.a'), V('5.a')),
          right('Wenn das andere an meiner Steuerbordseite ist', V('5.a')),
          wrong('Wenn mein Boot schneller ist als das andere', V('6.a'), V('5.a')),
        ]),
        frage('1.4-w2', 'Dein Motorboot und ein anderes fahren fast genau aufeinander zu, und ein Zusammenstoss droht. Was gilt?', [
          right('Ich halte nach Steuerbord', V('5.b')),
          wrong('Das andere Boot hält seinen Kurs', V('5.a'), V('5.b')),
          right('Das andere Boot soll an meiner Backbordseite vorbei', V('5.b')),
        ]),
        frage('1.4-w3', 'Ein entgegenkommendes Motorboot will anlegen und gibt deinem Motorboot zwei kurze Töne. Die Lage ist gefahrlos. Was tust du?', [
          right('Ich antworte mit zwei kurzen Tönen', V('5.c')),
          right('Ich lasse an meiner Steuerbordseite Platz', V('5.c')),
          wrong('Ich halte wie sonst nach Steuerbord', V('5.b'), V('5.c')),
        ]),
      ],
    },
    {
      id: '1.5',
      title: 'Überholen',
      steps: [
        step('1.5-s1', 'Du überholst, wenn du dich einem Boot so von hinten näherst, dass du nachts von ihm nur sein Hecklicht sehen würdest. Im Zweifel gilt: Du überholst.', [V('6.b')]),
        step('1.5-s2', 'Überholt ein Motorboot ein anderes, weicht das überholende Boot aus – ausser die Rangfolge gibt ihm den Vorrang.', [V('6.a')], overtaking),
        step('1.5-s3', 'Ein Beispiel für die Ausnahme: Überholt ein Kursschiff dein Motorboot, weichst du aus, denn das Kursschiff ist ein Vorrangschiff.', [V('6.a'), V('4.a')], kursOvertakes),
        step('1.5-s4', 'Wer überholt, bleibt der Überholende, auch wenn sich die Lage der beiden Boote später verändert. Er wird dadurch nicht zum kreuzenden Boot und muss weiter ausweichen.', [V('6.c')]),
      ],
      questions: [
        frage('1.5-q1', 'Motorboot A nähert sich Motorboot B von hinten. Nachts sähe A von B einzig das Hecklicht. Was gilt?', [
          right('A ist das überholende Boot', V('6.b')),
          wrong('Es gilt die Regel für kreuzende Kurse', V('5.a'), V('6.b')),
          right('A weicht aus', V('6.a')),
        ], { scene: still(overtaking, 'Boot A kommt von hinten an Boot B heran.') }),
        frage('1.5-q2', 'Ein Kursschiff überholt dein Motorboot. Was gilt?', [
          wrong('Das Kursschiff weicht aus, weil es überholt', V('6.a'), V('4.a')),
          right('Mein Motorboot weicht aus', V('4.a')),
          right('Die Rangfolge geht hier der Überholregel vor', V('6.a')),
        ]),
        frage('1.5-q3', 'Du überholst mit deinem Motorboot ein anderes. Später sieht es so aus, als würden sich eure Kurse kreuzen. Was gilt?', [
          right('Ich gelte weiterhin als Überholender', V('6.c')),
          right('Ich weiche weiterhin aus', V('6.c')),
          wrong('Das andere Boot weicht aus, wenn es mich an Steuerbord hat', V('5.a'), V('6.c')),
        ]),
        frage('1.5-q4', 'Woran erkennst du, dass du ein anderes Boot überholst?', [
          wrong('Ich bin schneller und komme von der Seite', V('6.a'), V('6.b')),
          wrong('Nachts sähe ich auch eines seiner Seitenlichter', V('5.a'), V('6.b')),
          right('Nachts sähe ich von ihm einzig das Hecklicht', V('6.b')),
        ]),
      ],
      reviewQuestions: [
        frage('1.5-w1', 'Ein anderes Motorboot überholt dein Motorboot. Was gilt?', [
          wrong('Es zählt, auf welcher Seite es überholt', V('5.a'), V('6.a')),
          wrong('Wir halten beide nach Steuerbord', V('5.b'), V('6.a')),
          right('Das andere Boot weicht mir aus', V('6.a')),
        ]),
        frage('1.5-w2', 'Dein Motorboot kommt einem anderen schräg von hinten nahe. Du bist unsicher, ob das schon Überholen ist. Was gilt?', [
          right('Ich gehe davon aus, dass ich überhole', V('6.b')),
          wrong('Ich behandle es als Kreuzen der Kurse', V('5.a'), V('6.b')),
          right('Ich weiche dem anderen Boot aus', V('6.a'), V('6.b')),
        ]),
        frage('1.5-w3', 'Motorboot A überholt Motorboot B und liegt jetzt an dessen Steuerbordseite. Die Kurse laufen wieder zusammen. Was gilt?', [
          wrong('B weicht aus, weil es A an Steuerbord hat', V('5.a'), V('6.c')),
          right('A muss weiterhin ausweichen', V('6.c')),
          wrong('Beide halten nach Steuerbord', V('5.b'), V('6.c')),
        ]),
      ],
    },
    {
      id: '1.6',
      title: 'Segelschiffe untereinander',
      steps: [
        step('1.6-s1', 'Unter Segelschiffen zählt der Wind. Luv ist die Seite, die dem Wind zugewandt ist. Beim Segelschiff liegt sie dem gesetzten Grosssegel gegenüber.', [LUV, V('7.c')], luvSide),
        step('1.6-s2', 'Droht ein Zusammenstoss und haben die beiden den Wind von verschiedenen Seiten, weicht das Schiff mit Wind von Backbord aus.', [V('7.a')], differentSides),
        step('1.6-s3', 'Haben beide den Wind von derselben Seite, weicht das Schiff aus, das weiter in Luv ist.', [V('7.b')], sameSide),
      ],
      questions: [
        frage('1.6-q1', 'Zwischen zwei Segelschiffen unter Segeln droht ein Zusammenstoss. A hat den Wind von Backbord, B von Steuerbord. Was gilt?', [
          wrong('Es zählt, wer weiter in Luv ist', V('7.b'), V('7.a')),
          wrong('Es zählt, wer das andere an Steuerbord hat', V('5.a'), V('7.a')),
          right('Schiff A weicht aus', V('7.a')),
        ], { scene: still(differentSides, 'Zwei Segelschiffe A und B nähern sich, mit dem Wind von verschiedenen Seiten.') }),
        frage('1.6-q2', 'Zwischen zwei Segelschiffen unter Segeln droht ein Zusammenstoss. Beide haben den Wind von derselben Seite. Was gilt?', [
          right('Das Schiff weiter in Luv weicht aus', V('7.b')),
          wrong('Das Schiff weiter in Lee weicht aus', V('7.b'), V('7.b')),
          wrong('Beide halten nach Steuerbord', V('5.b'), V('7.b')),
        ], { scene: still(sameSide, 'Zwei Segelschiffe mit dem Wind von derselben Seite.') }),
        frage('1.6-q3', 'Woran erkennst du bei einem Segelschiff die Luvseite?', [
          right('Sie ist dem Wind zugewandt', LUV),
          wrong('Sie liegt in Fahrtrichtung rechts', V('7.a'), LUV),
          right('Sie liegt dem gesetzten Grosssegel gegenüber', V('7.c')),
        ]),
        frage('1.6-q4', 'Ein Segelschiff trägt sein Grosssegel auf der Steuerbordseite. Was stimmt?', [
          wrong('Der Wind kommt von Steuerbord', V('7.c'), V('7.c'), LUV),
          right('Seine Luvseite ist die Backbordseite', V('7.c')),
          wrong('Es hat Vortritt vor einem Segelschiff mit Wind von Steuerbord', V('7.a'), V('7.a')),
        ], { scene: still(luvSide, 'Ein Segelschiff mit dem Grosssegel auf der Steuerbordseite.') }),
      ],
      reviewQuestions: [
        frage('1.6-w1', 'Zwischen deinem und einem anderen Segelschiff, beide unter Segeln, droht ein Zusammenstoss. Du hast den Wind von Steuerbord, das andere von Backbord. Was gilt?', [
          right('Das andere Schiff weicht aus', V('7.a')),
          wrong('Ich weiche aus, falls ich weiter in Luv bin', V('7.b'), V('7.a')),
          wrong('Wir halten beide nach Steuerbord', V('5.b'), V('7.a')),
        ]),
        frage('1.6-w2', 'Zwischen zwei Segelschiffen unter Segeln droht ein Zusammenstoss. Beide haben den Wind von Steuerbord, deines ist weiter in Lee. Was gilt?', [
          wrong('Mein Schiff weicht aus', V('7.b'), V('7.b')),
          wrong('Es zählt, wer das andere an Steuerbord hat', V('5.a'), V('7.b')),
          right('Das andere Schiff weicht aus', V('7.b')),
        ]),
        frage('1.6-w3', 'Bei einem Segelschiff kommt der Wind von Steuerbord. Was stimmt?', [
          right('Sein Grosssegel steht auf der Backbordseite', V('7.c')),
          right('Seine Luvseite ist die Steuerbordseite', LUV),
          wrong('Sein Grosssegel steht auf der Luvseite', V('7.c'), V('7.c')),
        ]),
        frage('1.6-w4', 'Was ist mit Luv gemeint?', [
          wrong('Die Seite, zu der der Wind wegweht', LUV, LUV),
          right('Die Seite, von der der Wind kommt', LUV),
          wrong('Die Seite, auf der das Grosssegel steht', V('7.c'), V('7.c')),
        ], { examRow: WORDS_ROW }),
      ],
    },
    {
      id: '1.7',
      title: 'Abstände beim Ausweichen',
      steps: [
        step('1.7-s1', 'Wer ausweichen muss, lässt dem anderen genug Raum, damit es seinen Kurs halten und manövrieren kann.', [V('8.a')]),
        step('1.7-s2', 'Zu einem Schleppverband und zu einem Berufsfischer mit Fischereizeichen hältst du mindestens 50 m Abstand. Fährst du hinter so einem Berufsfischer durch (achterlich), sind es mindestens 200 m.', [V('8.b'), V('8.c')], asternOfFischer),
        step('1.7-s3', 'Bei Vorrangschiffen gibt es keine feste Zahl. Du wählst den Abstand so, dass du sie weder behinderst noch gefährdest.', [V('8.d')]),
        step('1.7-s4', 'Soweit es geht, halten Vergnügungsschiffe und Sportboote dieselben Abstände auch zu Booten, die mit der Schleppangel fischen und das passende Zeichen zeigen. Güterschiffe und Schubverbände halten, soweit es geht, mindestens 200 m, wenn sie hinter Berufsfischern durchfahren.', [V('8.e'), V('8.f')]),
        step('1.7-s5', 'Wichtig: Droht ein Zusammenstoss, gelten die Ausweichregeln der Ziff. 419.4 bis 419.6 trotzdem ganz – egal, was die Abstandsregeln sagen.', [V('8.g')]),
      ],
      questions: [
        frage('1.7-q1', 'Ausserhalb des Bodensees: Wem gegenüber musst du beim Ausweichen mindestens 50 m Abstand halten?', [
          right('Einem Schleppverband', V('8.b')),
          wrong('Einem Kursschiff', V('8.b'), V('8.d')),
          right('Einem Berufsfischer mit Fischereizeichen', V('8.b')),
        ]),
        frage('1.7-q2', 'Ausserhalb des Bodensees: Du fährst mit dem Motorboot hinter einem Berufsfischer mit Fischereizeichen durch. Welcher Mindestabstand gilt?', [
          wrong('50 m', V('8.b'), V('8.c')),
          wrong('100 m', V('8.b'), V('8.c')),
          right('200 m', V('8.c')),
        ], { scene: still(asternOfFischer, 'Ein Motorboot fährt hinter einem Berufsfischer mit Fischereizeichen durch.') }),
        frage('1.7-q3', 'Ausserhalb des Bodensees: Du weichst einem Kursschiff aus. Was gilt für den Abstand?', [
          right('Ich wähle ihn passend zur Lage', V('8.d')),
          right('Das Kursschiff muss ungehindert weiterfahren können', V('8.d')),
          wrong('Es sind mindestens 50 m vorgeschrieben', V('8.b'), V('8.d')),
        ]),
        frage('1.7-q4', 'Ausserhalb von Bodensee und Genfersee: Ein Boot fischt mit der Schleppangel und zeigt das passende Zeichen. Welche Abstände hält dein Sportboot, soweit es geht?', [
          wrong('Mindestens 100 m nach jeder Seite', V('8.c'), V('8.e'), V('8.b')),
          right('Mindestens 50 m beim Ausweichen', V('8.e'), V('8.b')),
          right('Mindestens 200 m beim Durchfahren hinter ihm', V('8.e'), V('8.c')),
        ]),
        frage('1.7-q5', 'Ein Güterschiff fährt hinter einem Berufsfischer durch. Welcher Abstand gilt, soweit es geht?', [
          wrong('50 m genügen ihm', V('8.b'), V('8.f')),
          right('Es sind mindestens 200 m', V('8.f')),
          wrong('Sein Vortritt hebt den Abstand auf', V('4.b'), V('8.f')),
        ]),
        frage('1.7-q6', 'Ein Zusammenstoss droht, der Mindestabstand ist aber noch eingehalten. Was gilt?', [
          wrong('Der eingehaltene Abstand befreit vom Ausweichen', V('8.a'), V('8.g')),
          wrong('Die Abstandsregeln gehen den Ausweichregeln vor', V('8.b'), V('8.g')),
          right('Die Ausweichregeln gelten vollständig', V('8.g')),
        ]),
        frage('1.7-q7', 'Ausserhalb des Bodensees: Du musst einem anderen Motorboot ausweichen. Was lässt du ihm?', [
          right('Den Raum, den es für seinen Kurs braucht', V('8.a')),
          wrong('Einen Streifen von genau 50 m', V('8.b'), V('8.a')),
          right('Den Raum, den es für Manöver braucht', V('8.a')),
        ]),
      ],
      reviewQuestions: [
        frage('1.7-w1', 'Ausserhalb des Bodensees: Ein Segelschiff hat Vortritt vor deinem Motorboot. Wie viel Raum lässt du ihm?', [
          wrong('Genau 50 m, wie bei einem Schleppverband', V('8.b'), V('8.a')),
          right('Genug, damit es Kurs halten und manövrieren kann', V('8.a')),
          wrong('Genau 200 m, wenn ich hinter ihm durchfahre', V('8.c'), V('8.a')),
        ]),
        frage('1.7-w2', 'Ausserhalb des Bodensees: Du weichst einem Berufsfischer mit Fischereizeichen aus und fährst vor ihm durch. Welcher Mindestabstand gilt?', [
          right('50 m', V('8.b')),
          wrong('200 m', V('8.c'), V('8.b')),
          wrong('Eine feste Zahl fehlt in diesem Fall', V('8.d'), V('8.b')),
        ]),
        frage('1.7-w3', 'Ausserhalb des Bodensees: Bei welchem Manöver muss dein Motorboot mindestens 200 m Abstand halten?', [
          wrong('Vor einem Berufsfischer mit Zeichen durchfahren', V('8.b'), V('8.b')),
          wrong('Hinter einem Schleppverband durchfahren', V('8.b'), V('8.b')),
          right('Hinter einem Berufsfischer mit Zeichen durchfahren', V('8.c')),
        ]),
        frage('1.7-w4', 'Ausserhalb des Bodensees: Reichen 60 m Abstand, wenn du einem Kursschiff ausweichst?', [
          wrong('Ja, weil mindestens 50 m vorgeschrieben sind', V('8.b'), V('8.d')),
          right('Ja, falls es ungehindert und sicher weiterfährt', V('8.d')),
          wrong('Nein, vorgeschrieben sind mindestens 200 m', V('8.c'), V('8.d')),
        ]),
        frage('1.7-w5', 'Ausserhalb von Bodensee und Genfersee: Wie gelten die Abstände zu einem Schleppangelboot mit Zeichen für dein Sportboot?', [
          right('Ich halte sie ein, soweit es möglich ist', V('8.e')),
          wrong('Sie sind ohne Ausnahme Pflicht', V('8.b'), V('8.e')),
          wrong('Sie betreffen einzig Güterschiffe', V('8.f'), V('8.e')),
        ]),
        frage('1.7-w6', 'Ein Schubverband will hinter einem Berufsfischer durchfahren. Was gilt?', [
          right('Er hält mindestens 200 m ein, soweit es geht', V('8.f')),
          right('Für ein Güterschiff wäre es derselbe Abstand', V('8.f')),
          wrong('Sein Vortritt befreit ihn vom Abstand', V('4.b'), V('8.f')),
        ]),
        frage('1.7-w7', 'Zwei Motorboote mit kreuzenden Kursen sind noch 100 m auseinander, doch ein Zusammenstoss droht. A hat B an Steuerbord. Was gilt?', [
          wrong('A darf warten, bis es weniger als 50 m sind', V('8.b'), V('8.g')),
          right('A weicht aus', V('5.a'), V('8.g')),
          right('Der Abstand ändert nichts an den Ausweichregeln', V('8.g')),
        ]),
      ],
    },
  ],
}
