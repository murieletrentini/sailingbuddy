import type { Scene } from '../scene/scene.ts'
import type { Answer, Chapter, Question, Step } from './course.ts'

/**
 * Kapitel «Fahrregeln» (book Ziff. 419), pilot: the Vortritt rules of Ziff. 419.3 to 419.8.
 * Every Schritt and Frage cites Fakten from the Faktenregister (ADR 0003); the text is our own wording (ADR 0002).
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
const still = (scene: Scene, alt: string): Scene => ({
  alt,
  windTowards: scene.windTowards,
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
      id: '1.1',
      title: 'Wer weicht wem aus?',
      steps: [
        step('1.1-s1', 'Begegnen sich zwei Schiffe, oder überholt eines das andere, entscheidet zuerst die Art der Schiffe darüber, wer ausweichen muss. Dafür gibt es eine feste Rangfolge.', [V('4.scope')]),
        step('1.1-s2', 'Zuoberst stehen die Vorrangschiffe: Alle anderen weichen ihnen aus. Danach folgen die Güterschiffe. Ihnen weicht jedes Schiff aus, das kein Vorrangschiff ist.', [V('4.a'), V('4.b')], motorVsGueter),
        step('1.1-s3', 'Als Nächstes kommen Berufsfischer, die ihre Fischereizeichen zeigen. Wer weder Vorrang- noch Güterschiff ist, weicht ihnen aus – auch ein Segelschiff.', [V('4.c')], sailVsFischer),
        step('1.1-s4', 'Dann die Segelschiffe: Ihnen weichen alle aus, die in der Rangfolge tiefer stehen, zum Beispiel Motorboote.', [V('4.d')], motorVsSail),
        step('1.1-s5', 'Ruderbooten weicht jedes Schiff mit Maschinenantrieb aus. Einem Segelschiff unter Segeln weicht dagegen das Ruderboot aus. Läuft beim Segelschiff der Motor, zählt es als Schiff mit Maschinenantrieb, auch mit gesetzten Segeln: Dann weicht es dem Ruderboot aus.', [V('4.e'), V('4.e2'), SEGELSCHIFF], rowVsSail),
        step('1.1-s6', 'Ganz unten stehen Segelbretter und Drachensegelbretter. Sie weichen allen anderen Schiffen aus.', [V('4.f')], boardVsRow),
        step('1.1-s7', 'Verbände zählen wie Schiffe einer Stufe: Ein Schleppverband zählt als Vorrangschiff, ein Schubverband als Güterschiff.', [V('4.g')], motorVsSchlepp),
      ],
      questions: [
        frage('1.1-q1', 'Ein Motorboot und ein Güterschiff kreuzen sich. Wer weicht aus?', [
          wrong('Das Güterschiff, es ist schwerer zu steuern', V('4.e'), V('4.b')),
          right('Das Motorboot', V('4.b')),
          wrong('Wer das andere an Steuerbord hat', V('5.a'), V('4.b')),
        ], { scene: still(motorVsGueter, 'Ein Motorboot und ein Güterschiff, deren Kurse sich kreuzen.') }),
        frage('1.1-q2', 'Ein Segelschiff trifft auf einen Berufsfischer, der seine Fischereizeichen zeigt. Wer weicht aus?', [
          right('Das Segelschiff', V('4.c')),
          wrong('Der Berufsfischer, Segelschiffe stehen höher', V('4.d'), V('4.c'), V('4.d')),
          wrong('Wer den Wind von Backbord hat', V('7.a'), V('4.c')),
        ]),
        frage('1.1-q3', 'Ein Ruderboot und ein Segelschiff ohne laufenden Motor kommen sich gefährlich nahe. Wer weicht aus?', [
          wrong('Das Segelschiff, es zählt als Schiff mit Maschinenantrieb', SEGELSCHIFF, V('4.e2'), SEGELSCHIFF),
          wrong('Wer das andere an Steuerbord hat', V('5.a'), V('4.e2')),
          right('Das Ruderboot', V('4.e2')),
        ], { scene: still(rowVsSail, 'Ein Ruderboot und ein Segelschiff kommen sich nahe.') }),
        frage('1.1-q4', 'Ein Motorboot nähert sich einem Ruderboot. Wer weicht aus?', [
          wrong('Das Ruderboot, es ist wendiger', V('4.e2'), V('4.e')),
          right('Das Motorboot', V('4.e')),
          wrong('Wer das andere an Steuerbord hat', V('5.a'), V('4.e')),
        ], { scene: still(motorVsRow, 'Ein Motorboot nähert sich einem Ruderboot.') }),
        frage('1.1-q5', 'Ein Segelbrett und ein Ruderboot kommen sich nahe. Wer weicht aus?', [
          right('Das Segelbrett', V('4.f')),
          wrong('Das Ruderboot, Segel gehen vor', V('4.e2'), V('4.f')),
          wrong('Beide halten nach Steuerbord', V('5.b'), V('4.f')),
        ]),
        frage('1.1-q6', 'Wie zählt ein Schubverband, wenn es ums Ausweichen geht?', [
          wrong('Wie ein Vorrangschiff', V('4.g'), V('4.g')),
          right('Wie ein Güterschiff', V('4.g')),
          wrong('Wie ein gewöhnliches Motorboot', V('5.a'), V('4.g')),
        ]),
        frage('1.1-q7', 'Wann gilt die Rangfolge nach der Art der Schiffe?', [
          wrong('Nur bei Nacht', V('6.b'), V('4.scope')),
          wrong('Nur wenn schon eine Kollision droht', V('8.g'), V('4.scope')),
          right('Beim Begegnen und beim Überholen', V('4.scope')),
        ]),
        frage('1.1-q8', 'Ein Segelschiff hat die Segel gesetzt, fährt aber unter Motor. Es nähert sich einem Ruderboot. Wer weicht aus?', [
          wrong('Das Ruderboot, Segelschiffe stehen höher', V('4.e2'), V('4.e'), SEGELSCHIFF),
          wrong('Wer das andere an Steuerbord hat', V('5.a'), V('4.e'), SEGELSCHIFF),
          right('Das Segelschiff', V('4.e'), SEGELSCHIFF),
        ]),
      ],
    },
    {
      id: '1.2',
      title: 'Vorrangschiffe und Überwachung',
      steps: [
        step('1.2-s1', 'Vorrangschiffe sind Kursschiffe und andere Fahrgastschiffe, denen die Behörde den Vorrang gegeben hat. Ihnen weichen alle anderen Schiffe aus.', [VORRANGSCHIFF, V('4.a')], sailVsKursschiff),
        step('1.2-s2', 'Kommt ein Vorrangschiff näher, machst du ihm rechtzeitig die Wasserfläche in seiner Fahrtrichtung frei.', [V('4.i')], clearAhead),
        step('1.2-s3', 'Begegnen sich zwei Vorrangschiffe, hat das Kursschiff immer den Vortritt.', [V('4.h')], kursVsVorrang),
        step('1.2-s4', 'Noch vor der Rangfolge steht ein Schiff der Überwachungsbehörden mit blauem Blinklicht oder seinen besonderen Schallzeichen: Jedes Schiff weicht ihm aus, wenn nötig langsamer oder bis zum Stillstand.', [V('3.a'), V('4.scope')], blueLight),
      ],
      questions: [
        frage('1.2-q1', 'Was ist ein Vorrangschiff?', [
          wrong('Ein Schiff, das gewerbsmässig Güter befördert', V('4.b'), VORRANGSCHIFF),
          right('Ein Kursschiff oder ein Fahrgastschiff mit behördlichem Vorrang', VORRANGSCHIFF),
          wrong('Jedes Segelschiff, das unter Segeln fährt', V('4.d'), VORRANGSCHIFF),
        ], { examRow: WORDS_ROW }),
        frage('1.2-q2', 'Ein Kursschiff kommt auf dein Segelschiff zu. Was tust du?', [
          right('Ich mache die Wasserfläche in seiner Fahrtrichtung frei', V('4.a'), V('4.i')),
          wrong('Ich halte Kurs, Segelschiffe haben Vortritt', V('4.d'), V('4.a')),
          wrong('Ich verlange mit zwei kurzen Tönen Platz', V('5.c'), V('4.a'), V('4.i')),
        ], { scene: still(sailVsKursschiff, 'Ein Kursschiff fährt auf ein Segelschiff zu.') }),
        frage('1.2-q3', 'Ein Kursschiff und ein anderes Vorrangschiff kreuzen sich. Wer hat Vortritt?', [
          wrong('Das Schiff, das von Steuerbord kommt', V('5.a'), V('4.h')),
          wrong('Das Schiff, das überholt wird', V('6.a'), V('4.h')),
          right('Das Kursschiff', V('4.h')),
        ]),
        frage('1.2-q4', 'Ein Schiff mit blauem Blinklicht kreuzt den Weg eines Kursschiffs. Wer weicht aus?', [
          wrong('Das Schiff mit dem blauen Blinklicht', V('4.a'), V('3.a')),
          right('Das Kursschiff', V('3.a')),
          wrong('Wer das andere an Steuerbord hat', V('5.a'), V('3.a')),
        ]),
      ],
    },
    {
      id: '1.3',
      title: 'Motorschiffe kreuzen und begegnen',
      steps: [
        step('1.3-s1', 'Zwei Motorboote, und keines muss nach der Rangfolge ausweichen: Kreuzen sich ihre Kurse so, dass sie zusammenstossen könnten, weicht das Boot aus, welches das andere an seiner Steuerbordseite hat.', [V('5.a')], crossing),
        step('1.3-s2', 'Fahren zwei Motorboote genau oder fast genau aufeinander zu, halten beide nach Steuerbord. So fahren sie Backbord an Backbord aneinander vorbei. Bist du unsicher, ob es so eine Lage ist, gehst du davon aus.', [V('5.b')], headOn),
        step('1.3-s3', 'In besonderen Lagen, vor allem beim Anlegen, darfst du verlangen, Steuerbord an Steuerbord zu passieren – aber nur, wenn das gefahrlos geht. Du gibst dazu «zwei kurze Töne». Das andere Boot antwortet gleich und lässt dir an seiner Steuerbordseite Platz.', [V('5.c')]),
      ],
      questions: [
        frage('1.3-q1', 'Die Kurse zweier Motorboote kreuzen sich. Boot A hat Boot B an seiner Steuerbordseite. Wer weicht aus?', [
          right('Boot A', V('5.a')),
          wrong('Boot B, es hat A an Backbord', V('7.a'), V('5.a')),
          wrong('Beide halten nach Steuerbord', V('5.b'), V('5.a')),
        ], { scene: still(crossing, 'Zwei Motorboote A und B, deren Kurse sich kreuzen. B ist rechts von A.') }),
        frage('1.3-q2', 'Zwei Motorboote fahren genau aufeinander zu. Was tun beide?', [
          wrong('Beide halten nach Backbord', V('5.c'), V('5.b')),
          wrong('Das Boot mit Wind von Backbord weicht aus', V('7.a'), V('5.b')),
          right('Beide halten nach Steuerbord', V('5.b')),
        ]),
        frage('1.3-q3', 'Du bist unsicher, ob ihr genau aufeinander zufahrt. Wovon gehst du aus?', [
          wrong('Dass sich unsere Kurse nur kreuzen', V('5.a'), V('5.b')),
          right('Dass wir aufeinander zufahren', V('5.b')),
          wrong('Dass ich das andere Boot überhole', V('6.b'), V('5.b')),
        ]),
        frage('1.3-q4', 'Beim Anlegen möchtest du ein entgegenkommendes Motorboot Steuerbord an Steuerbord passieren. Was gilt?', [
          right('Ich gebe zwei kurze Töne, das andere Boot antwortet gleich', V('5.c')),
          wrong('Ich weiche ohne Zeichen nach Backbord aus', V('5.b'), V('5.c')),
          wrong('Das geht nur, wenn ich das andere Boot überhole', V('6.a'), V('5.c')),
        ]),
      ],
    },
    {
      id: '1.4',
      title: 'Überholen',
      steps: [
        step('1.4-s1', 'Du überholst, wenn du dich einem Boot so von hinten näherst, dass du nachts von ihm nur sein Hecklicht sehen würdest. Im Zweifel gilt: Du überholst.', [V('6.b')]),
        step('1.4-s2', 'Überholt ein Motorboot ein anderes, weicht das überholende Boot aus – ausser die Rangfolge gibt ihm den Vorrang.', [V('6.a')], overtaking),
        step('1.4-s3', 'Ein Beispiel für die Ausnahme: Überholt ein Kursschiff dein Motorboot, weichst du aus, denn das Kursschiff ist ein Vorrangschiff.', [V('6.a'), V('4.a')], kursOvertakes),
        step('1.4-s4', 'Wer überholt, bleibt der Überholende, auch wenn sich die Lage der beiden Boote später verändert. Er wird dadurch nicht zum kreuzenden Boot und muss weiter ausweichen.', [V('6.c')]),
      ],
      questions: [
        frage('1.4-q1', 'Boot A nähert sich Boot B von hinten. Nachts würde A von B nur das Hecklicht sehen. Beide sind Motorboote. Wer weicht aus?', [
          wrong('Boot B, weil es überholt wird', V('6.a'), V('6.a')),
          right('Boot A', V('6.a'), V('6.b')),
          wrong('Boot B, weil es A an Steuerbord hat', V('5.a'), V('6.a'), V('6.b')),
        ], { scene: still(overtaking, 'Boot A kommt von hinten an Boot B heran.') }),
        frage('1.4-q2', 'Ein Kursschiff überholt dein Motorboot. Wer weicht aus?', [
          wrong('Das Kursschiff, weil es überholt', V('6.a'), V('4.a'), V('6.a')),
          wrong('Keines, solange beide Abstand halten', V('8.d'), V('4.a')),
          right('Mein Motorboot', V('4.a'), V('6.a')),
        ]),
        frage('1.4-q3', 'Du überholst ein Motorboot. Später sieht es so aus, als würden sich eure Kurse kreuzen. Was gilt?', [
          wrong('Jetzt gilt die Regel für kreuzende Kurse', V('5.a'), V('6.c')),
          right('Ich bleibe der Überholende und weiche weiter aus', V('6.c')),
          wrong('Jetzt muss das andere Boot ausweichen', V('6.a'), V('6.c')),
        ]),
        frage('1.4-q4', 'Wann überholst du ein anderes Boot?', [
          right('Wenn ich nachts von ihm nur das Hecklicht sehen würde', V('6.b')),
          wrong('Wenn ich schneller fahre als das andere Boot', V('6.a'), V('6.b')),
          wrong('Wenn das andere Boot an meiner Steuerbordseite ist', V('5.a'), V('6.b')),
        ]),
      ],
    },
    {
      id: '1.5',
      title: 'Segelschiffe untereinander',
      steps: [
        step('1.5-s1', 'Unter Segelschiffen zählt der Wind. Luv ist die Seite, die dem Wind zugewandt ist. Beim Segelschiff liegt sie dem gesetzten Grosssegel gegenüber.', [LUV, V('7.c')], luvSide),
        step('1.5-s2', 'Droht ein Zusammenstoss und haben die beiden den Wind von verschiedenen Seiten, weicht das Schiff mit Wind von Backbord aus.', [V('7.a')], differentSides),
        step('1.5-s3', 'Haben beide den Wind von derselben Seite, weicht das Schiff aus, das weiter in Luv ist.', [V('7.b')], sameSide),
      ],
      questions: [
        frage('1.5-q1', 'Zwei Segelschiffe nähern sich. A hat den Wind von Backbord, B von Steuerbord. Wer weicht aus?', [
          wrong('B, weil es weiter in Luv ist', V('7.b'), V('7.a')),
          right('A', V('7.a')),
          wrong('Wer das andere an Steuerbord hat', V('5.a'), V('7.a')),
        ], { scene: still(differentSides, 'Zwei Segelschiffe A und B nähern sich, mit dem Wind von verschiedenen Seiten.') }),
        frage('1.5-q2', 'Zwei Segelschiffe haben den Wind von derselben Seite. Wer weicht aus?', [
          right('Das Schiff, das weiter in Luv ist', V('7.b')),
          wrong('Das Schiff, das weiter in Lee ist', V('7.c'), V('7.b')),
          wrong('Das Schiff mit Wind von Backbord', V('7.a'), V('7.b')),
        ], { scene: still(sameSide, 'Zwei Segelschiffe mit dem Wind von derselben Seite, eines weiter in Luv.') }),
        frage('1.5-q3', 'Wo liegt bei einem Segelschiff die Luvseite?', [
          wrong('Auf der Seite, auf der das Grosssegel steht', V('7.c'), V('7.c')),
          wrong('Immer auf der Steuerbordseite', V('7.a'), V('7.c')),
          right('Gegenüber dem gesetzten Grosssegel', V('7.c')),
        ]),
        frage('1.5-q4', 'Ein Segelschiff hat sein Grosssegel auf der Steuerbordseite. Von wo kommt der Wind?', [
          wrong('Von Steuerbord', V('7.c'), V('7.c'), LUV),
          right('Von Backbord', V('7.c'), LUV),
          wrong('Von hinten, wie beim Überholen', V('6.b'), V('7.c'), LUV),
        ], { scene: still(luvSide, 'Ein Segelschiff mit dem Grosssegel auf der Steuerbordseite.') }),
      ],
    },
    {
      id: '1.6',
      title: 'Abstände beim Ausweichen',
      steps: [
        step('1.6-s1', 'Wer ausweichen muss, lässt dem anderen genug Raum, damit es seinen Kurs halten und manövrieren kann.', [V('8.a')]),
        step('1.6-s2', 'Zu einem Schleppverband und zu einem Berufsfischer mit Fischereizeichen hältst du mindestens 50 m Abstand. Fährst du hinter so einem Berufsfischer durch (achterlich), sind es mindestens 200 m.', [V('8.b'), V('8.c')], asternOfFischer),
        step('1.6-s3', 'Bei Vorrangschiffen gibt es keine feste Zahl. Du wählst den Abstand so, dass du sie weder behinderst noch gefährdest.', [V('8.d')]),
        step('1.6-s4', 'Soweit es geht, halten Vergnügungsschiffe und Sportboote dieselben Abstände auch zu Booten, die mit der Schleppangel fischen und das passende Zeichen zeigen. Güterschiffe und Schubverbände halten, soweit es geht, mindestens 200 m, wenn sie hinter Berufsfischern durchfahren.', [V('8.e'), V('8.f')]),
        step('1.6-s5', 'Wichtig: Droht ein Zusammenstoss, gelten die Ausweichregeln der Ziff. 419.4 bis 419.6 trotzdem ganz – egal, was die Abstandsregeln sagen.', [V('8.g')]),
      ],
      questions: [
        frage('1.6-q1', 'Du musst einem Schleppverband ausweichen. Welchen Abstand hältst du mindestens?', [
          wrong('200 m', V('8.c'), V('8.b')),
          wrong('Es gibt keine feste Zahl', V('8.d'), V('8.b')),
          right('50 m', V('8.b')),
        ]),
        frage('1.6-q2', 'Du fährst hinter einem Berufsfischer mit Fischereizeichen durch. Welcher Abstand gilt mindestens?', [
          right('200 m', V('8.c')),
          wrong('50 m', V('8.b'), V('8.c')),
          wrong('Es gibt keine feste Zahl', V('8.d'), V('8.c')),
        ], { scene: still(asternOfFischer, 'Ein Motorboot fährt hinter einem Berufsfischer mit Fischereizeichen durch.') }),
        frage('1.6-q3', 'Welchen Abstand hältst du zu einem Vorrangschiff?', [
          wrong('Mindestens 50 m', V('8.b'), V('8.d')),
          right('So viel, dass es weder behindert noch gefährdet wird', V('8.d')),
          wrong('Mindestens 200 m', V('8.c'), V('8.d')),
        ]),
        frage('1.6-q4', 'Wer hält die Abstände, soweit es geht, auch zu Schleppangelfischern mit Zeichen ein?', [
          wrong('Güterschiffe und Schubverbände', V('8.f'), V('8.e')),
          right('Vergnügungsschiffe und Sportboote', V('8.e')),
          wrong('Nur Vorrangschiffe', V('8.d'), V('8.e')),
        ]),
        frage('1.6-q5', 'Ein Güterschiff fährt hinter einem Berufsfischer durch. Welcher Abstand gilt, soweit es geht?', [
          right('Mindestens 200 m', V('8.f')),
          wrong('Mindestens 50 m', V('8.b'), V('8.f')),
          wrong('Keiner, Güterschiffe haben Vorrang', V('4.b'), V('8.f')),
        ]),
        frage('1.6-q6', 'Es droht ein Zusammenstoss, der Mindestabstand ist aber noch eingehalten. Was gilt?', [
          wrong('Zuerst gelten die Abstandsregeln', V('8.b'), V('8.g')),
          wrong('Wer den Abstand hält, muss nicht ausweichen', V('8.a'), V('8.g')),
          right('Die Ausweichregeln gelten trotzdem ganz', V('8.g')),
        ]),
        frage('1.6-q7', 'Was lässt ein Boot, das ausweichen muss, dem anderen?', [
          right('Genug Raum für Kurs und Manöver', V('8.a')),
          wrong('Immer genau 50 m Abstand', V('8.b'), V('8.a')),
          wrong('Seine Steuerbordseite frei', V('5.c'), V('8.a')),
        ]),
      ],
    },
  ],
}
