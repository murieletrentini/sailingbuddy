import type { Scene } from '../scene/scene.ts'
import { DREI_LANGE_TOENE, VIER_KURZE_TOENE } from '../sound/signal.ts'
import { frageIn, right, step, still, wrong } from './authoring.ts'
import type { Lesson } from './course.ts'

/**
 * Kapitel «Fahrregeln», everyday rules around Vortritt: book Ziff. 419.1, 419.2 and 419.9 to 419.14.
 * Every Schritt and Antwort cites Fakten from the Faktenregister (ADR 0003); the text is our own wording (ADR 0002).
 * Fragen name the Bodensee or the Genfersee wherever the book has another rule there.
 */

const WORDS_ROW = 'r201-woerterbuch'
const frage = frageIn('r419-fahrregeln')

const E = (key: string) => `fahrregeln.419-${key}`
const V = (key: string) => `vortritt.419-${key}`
const STRANDBOOT = 'begriffe.201.strandboot'
const TAUCHERFLAGGE = 'zeichen.519.a'
const WELLENFLAGGE = 'zeichen.504-5.a'
const TAFEL_E5 = 'zeichen.524-2.a'

// Szenen: 100 × 100 units, north up, land at the bottom.

const strandboote: Scene = {
  alt: 'Ein Strandboot ist in der inneren Uferzone unterwegs. Ein zweites ist weiter draussen, 100 m neben einem Motorboot, das es begleitet.',
  metresPerUnit: 5,
  shore: { y: 90, zones: true },
  marks: [{ kind: 'distance', from: { x: 40, y: 22 }, to: { x: 60, y: 22 }, metres: 100 }],
  boats: [
    { id: 's1', kind: 'strandboot', from: { x: 30, y: 78 }, to: { x: 62, y: 78 } },
    { id: 'm', kind: 'motor', label: 'Begleitboot', from: { x: 40, y: 16 }, to: { x: 40, y: 16 } },
    { id: 's2', kind: 'strandboot', from: { x: 60, y: 16 }, to: { x: 60, y: 16 } },
  ],
}

const taucher: Scene = {
  alt: 'Ein Boot zeigt die blau-weisse Taucherflagge. Ein Motorboot fährt mit 50 m Abstand vorbei.',
  metresPerUnit: 1.5,
  marks: [{ kind: 'distance', from: { x: 35, y: 50 }, to: { x: 68.3, y: 50 }, metres: 50 }],
  boats: [
    { id: 't', kind: 'motor', label: 'Taucher', flag: 'taucher', from: { x: 30, y: 50 }, to: { x: 30, y: 50 } },
    { id: 'm', kind: 'motor', from: { x: 72, y: 90 }, to: { x: 72, y: 14 } },
  ],
}

const wellenschlag: Scene = {
  alt: 'Ein Messboot zeigt eine Flagge, oben rot und unten weiss. Ein Motorboot fährt mit grossem Abstand vorbei.',
  boats: [
    { id: 'w', kind: 'motor', label: 'Messboot', flag: 'wellenschlag', from: { x: 26, y: 50 }, to: { x: 26, y: 50 } },
    { id: 'm', kind: 'motor', from: { x: 84, y: 90 }, to: { x: 84, y: 14 } },
  ],
}

const manoevrierunfaehig: Scene = {
  alt: 'Auf einem treibenden Boot wird eine rote Flagge geschwenkt. Ein Segelschiff weicht ihm aus.',
  boats: [
    { id: 'u', kind: 'motor', label: 'manövrierunfähig', flag: 'rot', from: { x: 50, y: 44 }, to: { x: 50, y: 44 } },
    { id: 's', kind: 'sail', sail: 'steuerbord', from: { x: 50, y: 92 }, via: { x: 74, y: 52 }, to: { x: 72, y: 14 } },
  ],
  givesWay: 's',
  factId: E('11.c'),
}

const hafen: Scene = {
  alt: 'Motorboot A fährt aus dem Hafen. Motorboot B will hinein und weicht aus.',
  shore: { y: 86 },
  marks: [{ kind: 'harbour', at: { x: 50, y: 70 } }],
  boats: [
    { id: 'a', kind: 'motor', label: 'A', from: { x: 50, y: 78 }, to: { x: 50, y: 16 } },
    { id: 'b', kind: 'motor', label: 'B', from: { x: 14, y: 24 }, via: { x: 30, y: 46 }, to: { x: 28, y: 58 } },
  ],
  givesWay: 'b',
  factId: E('12.a'),
}

const kursschiffFaehrtEin: Scene = {
  alt: 'Ein Kursschiff fährt in den Hafen ein. Motorboot A will hinaus und macht ihm Platz.',
  shore: { y: 86 },
  marks: [{ kind: 'harbour', at: { x: 50, y: 66 } }],
  boats: [
    { id: 'k', kind: 'kursschiff', from: { x: 50, y: 20 }, to: { x: 50, y: 60 } },
    { id: 'a', kind: 'motor', label: 'A', from: { x: 60, y: 79 }, to: { x: 64, y: 79 } },
  ],
  givesWay: 'a',
  factId: E('12.a'),
}

const landestelle: Scene = {
  alt: 'Eine Landestelle mit der Tafel Festmacheverbot und der Zusatztafel «Ausgenommen Kursschiffe». Ein Kursschiff legt an.',
  shore: { y: 84 },
  marks: [
    { kind: 'landing', at: { x: 50, y: 70 }, label: 'Landestelle' },
    { kind: 'sign', sign: 'A.9', at: { x: 28, y: 84 }, plate: 'Ausgenommen Kursschiffe' },
  ],
  boats: [{ id: 'k', kind: 'kursschiff', from: { x: 14, y: 30 }, via: { x: 36, y: 60 }, to: { x: 58, y: 64 } }],
}

const tafelA9: Scene = {
  alt: 'Eine Landestelle mit der Tafel Festmacheverbot und der Zusatztafel «Ausgenommen Kursschiffe».',
  shore: landestelle.shore,
  marks: landestelle.marks,
  boats: [],
}

const uferzonen: Scene = {
  alt: 'Das Ufer mit der inneren Uferzone bis 150 m und der äusseren Uferzone bis 300 m. Ein Motorboot fährt der Grenze der äusseren Uferzone entlang.',
  metresPerUnit: 5,
  shore: { y: 90, zones: true },
  boats: [{ id: 'm', kind: 'motor', from: { x: 12, y: 20 }, to: { x: 88, y: 20 } }],
}

const kuerzesterWeg: Scene = {
  alt: 'Ein Motorboot fährt auf dem kürzesten Weg durch die innere Uferzone zum Steg.',
  metresPerUnit: 5,
  shore: { y: 90, zones: true },
  marks: [{ kind: 'landing', at: { x: 60, y: 77 }, label: 'Steg' }],
  boats: [{ id: 'm', kind: 'motor', from: { x: 54, y: 16 }, to: { x: 54, y: 82 } }],
}

const schilf: Scene = {
  alt: 'Ein Motorboot fährt mit 25 m Abstand an einem Schilfbestand vorbei.',
  metresPerUnit: 1,
  shore: { y: 88 },
  marks: [
    { kind: 'plants', at: { x: 40, y: 83 } },
    { kind: 'plants', at: { x: 58, y: 83 }, label: 'Schilf' },
    { kind: 'distance', from: { x: 40, y: 54 }, to: { x: 40, y: 79 }, metres: 25 },
  ],
  boats: [{ id: 'm', kind: 'motor', from: { x: 10, y: 51 }, to: { x: 88, y: 51 } }],
}

const startgasse: Scene = {
  alt: 'Am Ufer steht eine blaue Tafel mit einem Wasserskifahrer. Zwischen gelben Bojen führt eine Startgasse durch die Uferzonen hinaus. Ein Boot zieht darin einen Wasserskifahrer.',
  metresPerUnit: 5,
  shore: { y: 90, zones: true },
  marks: [
    { kind: 'sign', sign: 'E.5', at: { x: 74, y: 97 } },
    ...[32, 46, 60, 74].flatMap((y) => [{ kind: 'buoy' as const, at: { x: 42, y } }, { kind: 'buoy' as const, at: { x: 64, y } }]),
  ],
  boats: [{ id: 'w', kind: 'wasserski', from: { x: 53, y: 66 }, to: { x: 53, y: 16 } }],
}

const tafelE5: Scene = {
  alt: 'Am Ufer steht eine blaue Tafel mit einem Wasserskifahrer, davor liegen gelbe, kugelförmige Bojen.',
  shore: { y: 84 },
  marks: [
    { kind: 'sign', sign: 'E.5', at: { x: 50, y: 88 } },
    ...[24, 44, 64].flatMap((y) => [{ kind: 'buoy' as const, at: { x: 34, y } }, { kind: 'buoy' as const, at: { x: 66, y } }]),
  ],
  boats: [],
}

const wasserskiAbstand: Scene = {
  alt: 'Ein Boot zieht einen Wasserskifahrer und fährt mit 50 m Abstand an einem Ruderboot vorbei.',
  metresPerUnit: 1.5,
  marks: [{ kind: 'distance', from: { x: 50, y: 33 }, to: { x: 50, y: 66.3 }, metres: 50 }],
  boats: [
    { id: 'w', kind: 'wasserski', from: { x: 26, y: 30 }, to: { x: 82, y: 30 } },
    { id: 'r', kind: 'row', from: { x: 44, y: 70 }, to: { x: 56, y: 70 } },
  ],
}

const tafelE5ter: Scene = {
  alt: 'Am Ufer steht eine blaue Tafel mit einer Person auf einem Brett, die von einem Drachen gezogen wird.',
  shore: { y: 84 },
  marks: [{ kind: 'sign', sign: 'E.5ter', at: { x: 50, y: 88 } }],
  boats: [],
}

/** 1.1: comes before the Vortritt rules, as in the book. */
export const beforeVortritt: Lesson[] = [
  {
    id: '1.1',
    title: 'Allgemeine Regeln',
    steps: [
      step('1.1-s1', 'Du wählst dein Tempo so, dass du auf dem Wasser jederzeit tun kannst, was die Regeln von dir verlangen, zum Beispiel ausweichen oder anhalten. Auf dem Bodensee gilt dazu eine Höchstgeschwindigkeit.', [E('1.a')]),
      step('1.1-s2', 'Ein Manöver beginnst du früh genug. Und du machst es so klar, dass die anderen sofort sehen, was du vorhast.', [E('1.b')]),
      step('1.1-s3', 'Änderst du den Kurs oder das Tempo, darf deswegen kein Zusammenstoss drohen.', [E('1.c')]),
      step('1.1-s4', 'Wer ein Schiff gerade nicht sicher führen kann, lässt es bleiben. Der Grund spielt keine Rolle: Krankheit, Alkohol oder etwas anderes.', [E('1.d')]),
      step('1.1-s5', 'Ein Strandboot ist ein aufblasbares Bade- oder Freizeitgerät mit einer einzigen Luftkammer aus unverstärktem Material. Auch Luftmatratzen und Schwimmhilfen zählen dazu.', [STRANDBOOT]),
      step('1.1-s6', 'Strandboote und Schiffe unter 2,50 m Länge gehören in die innere Uferzone, also höchstens 150 m vom Ufer weg. Weiter draussen brauchen sie ein Begleitschiff, von dem sie sich höchstens 150 m entfernen. Bodensee und Genfersee haben eigene Regeln.', [E('2.a')], strandboote),
    ],
    questions: [
      frage('1.1-q1', 'Ausserhalb des Bodensees: Wonach richtest du dein Tempo auf offenem Wasser?', [
        wrong('Nach dem schnellsten Boot in meiner Nähe', V('6.a'), E('1.a')),
        right('Danach, dass ich jederzeit meine Pflichten im Verkehr erfüllen kann', E('1.a')),
        wrong('Nach einer festen Höchstgeschwindigkeit für den ganzen See', E('13.d'), E('1.a')),
      ]),
      frage('1.1-q2', 'Wie führst du ein Manöver aus?', [
        right('So, dass andere es klar erkennen', E('1.b')),
        wrong('Erst, wenn das andere Boot reagiert hat', V('5.c'), E('1.b')),
        right('Früh genug', E('1.b')),
      ]),
      frage('1.1-q3', 'Du willst deinen Kurs ändern. Worauf achtest du?', [
        right('Es darf deswegen kein Zusammenstoss drohen', E('1.c')),
        right('Für eine Änderung des Tempos gilt dasselbe', E('1.c')),
        wrong('Langsame Fahrt genügt, der Verkehr ist dann egal', E('1.a'), E('1.c')),
      ]),
      frage('1.1-q4', 'Du hast Wein getrunken und fährst deshalb unsicher. Was gilt?', [
        wrong('Ich darf langsam in den nahen Hafen fahren', E('1.a'), E('1.d')),
        wrong('Ich darf fahren, wenn mich jemand begleitet', E('14.c'), E('1.d')),
        right('Ich darf das Schiff in diesem Zustand nicht führen', E('1.d')),
      ]),
      frage('1.1-q5', 'Was zählt als Strandboot?', [
        right('Eine Luftmatratze', STRANDBOOT),
        wrong('Ein kurzes Ruderboot aus Holz', V('4.e'), STRANDBOOT),
        right('Ein Badeboot mit einer Luftkammer aus unverstärktem Material', STRANDBOOT),
      ], { examRow: WORDS_ROW }),
      frage('1.1-q6', 'Ausserhalb von Bodensee und Genfersee: Dein Boot ist 2,30 m lang. Wo darfst du damit fahren?', [
        right('Bis 150 m vom Ufer', E('2.a')),
        wrong('Ohne Begleitung bis 300 m vom Ufer', E('13.b'), E('2.a')),
        right('Bis 150 m um ein Schiff, das mich begleitet', E('2.a')),
      ]),
    ],
    reviewQuestions: [
      frage('1.1-w1', 'Ausserhalb des Bodensees: Auf dem See sind viele Boote unterwegs. Was heisst das für dein Tempo?', [
        right('Ich fahre so, dass ich jederzeit reagieren kann', E('1.a')),
        wrong('Ich halte mein Tempo, solange ich Vortritt habe', V('5.a'), E('1.a')),
        wrong('Ich fahre so schnell wie die Boote um mich herum', V('6.a'), E('1.a')),
      ]),
      frage('1.1-w2', 'Du musst einem anderen Boot ausweichen. Wie soll dein Manöver aussehen?', [
        wrong('So klein, dass es kaum auffällt', V('8.a'), E('1.b')),
        right('Deutlich zu erkennen', E('1.b')),
        wrong('So spät, dass die Lage eindeutig ist', V('5.b'), E('1.b')),
      ]),
      frage('1.1-w3', 'Hinter dir fährt ein Motorboot, und du willst stark bremsen. Was gilt?', [
        wrong('Bremsen ist frei, heikel sind Kursänderungen', E('1.c'), E('1.c')),
        wrong('Die Verantwortung liegt allein beim Boot hinter mir', V('6.a'), E('1.c')),
        right('Ich darf dadurch keinen Zusammenstoss riskieren', E('1.c')),
      ]),
      frage('1.1-w4', 'Wer muss das Steuer jemand anderem überlassen?', [
        right('Wer wegen Krankheit unsicher fährt', E('1.d')),
        right('Wer wegen Alkohol unsicher fährt', E('1.d')),
        wrong('Wer sicher fährt, aber diesen See kaum kennt', E('1.d'), E('1.d')),
      ]),
      frage('1.1-w5', 'Dein Kind paddelt auf einer Luftmatratze. Als was zählt sie?', [
        wrong('Als Ruderboot, weil es paddelt', V('4.e'), STRANDBOOT),
        right('Als Strandboot', STRANDBOOT),
        wrong('Als Segelbrett, weil sie flach ist', V('4.f'), STRANDBOOT),
      ], { examRow: WORDS_ROW }),
      frage('1.1-w6', 'Ausserhalb von Bodensee und Genfersee: Kinder sitzen in einem Strandboot, 250 m vom Ufer weg. Was gilt?', [
        wrong('Das ist auch ohne Begleitung erlaubt', E('13.b'), E('2.a')),
        wrong('Ein Begleitschiff in Sichtweite genügt', E('14.c'), E('2.a')),
        right('Ein Begleitschiff darf höchstens 150 m entfernt sein', E('2.a')),
      ]),
    ],
  },
]

/** 1.8 to 1.12. */
export const afterVortritt: Lesson[] = [
  {
    id: '1.8',
    title: 'Taucher, Wellen und Pannen',
    steps: [
      step('1.8-s1', 'Eine blau-weisse Flagge zeigt: Hier wird getaucht. Sie steht am Ufer, wenn vom Land aus getaucht wird, sonst auf dem Boot. Zu beiden hältst du mindestens 50 m Abstand. Der Genfersee hat dafür eine eigene Regel.', [E('9.a'), TAUCHERFLAGGE], taucher),
      step('1.8-s2', 'Eine Flagge, oben rot und unten weiss, zeigt am Tag: Dieses Schiff braucht für seinen Einsatz ruhiges Wasser. Du wirst deutlich langsamer und bleibst so weit weg, wie es geht.', [E('10.a'), WELLENFLAGGE], wellenschlag),
      step('1.8-s3', 'Manche Schiffe sind manövrierunfähig: Sie können nicht mehr ausweichen. Nähert sich ein anderes Schiff, schwenken sie ein Licht oder eine rote Flagge. Alle anderen weichen ihnen aus, egal wer sonst Vortritt hätte.', [E('11.a'), E('11.c')], manoevrierunfaehig),
      step('1.8-s4', 'Zusätzlich darf ein manövrierunfähiges Schiff «vier kurze Töne» geben. Verlangt ist das nicht.', [E('11.b')], undefined, { sound: VIER_KURZE_TOENE }),
    ],
    questions: [
      frage('1.8-q1', 'Ausserhalb des Genfersees: Ein Boot zeigt die Taucherflagge. Welcher Abstand ist vorgeschrieben?', [
        wrong('Mindestens 25 m', E('13.h'), E('9.a')),
        right('Mindestens 50 m', E('9.a')),
        wrong('Mindestens 200 m', V('8.c'), E('9.a')),
      ]),
      frage('1.8-q2', 'Ausserhalb des Genfersees: Am Ufer steht eine Taucherflagge, auf dem Wasser ist kein Boot zu sehen. Was gilt?', [
        right('Hier wird vom Land aus getaucht', TAUCHERFLAGGE),
        wrong('Die Flagge zählt erst auf einem Boot', E('9.a'), E('9.a')),
        right('Ich halte mindestens 50 m Abstand zu dieser Stelle', E('9.a')),
      ]),
      frage('1.8-q3', 'Wie sieht die Taucherflagge aus?', [
        wrong('Rot und weiss', WELLENFLAGGE, TAUCHERFLAGGE),
        wrong('Ganz rot', E('11.a'), TAUCHERFLAGGE),
        right('Blau und weiss', TAUCHERFLAGGE),
      ]),
      frage('1.8-q4', 'Ein Boot zeigt diese Flagge, oben rot und unten weiss. Was tust du?', [
        right('Ich fahre deutlich langsamer', E('10.a'), WELLENFLAGGE),
        right('Ich halte möglichst viel Abstand', E('10.a'), WELLENFLAGGE),
        wrong('Ich rechne mit Tauchern im Wasser', TAUCHERFLAGGE, WELLENFLAGGE),
      ], { scene: still(wellenschlag, 'Ein Boot zeigt eine Flagge, oben rot und unten weiss. Ein Motorboot nähert sich.') }),
      frage('1.8-q5', 'Dein Motorboot lässt sich nach einer Panne kaum mehr steuern. Ein anderes Boot kommt näher. Welches Zeichen gibst du?', [
        wrong('Ich setze eine blau-weisse Flagge', TAUCHERFLAGGE, E('11.a')),
        right('Ich schwenke ein Licht oder eine rote Flagge', E('11.a')),
        wrong('Ich setze eine Flagge, oben rot und unten weiss', WELLENFLAGGE, E('11.a')),
      ]),
      frage('1.8-q6', 'Du hörst von einem anderen Boot dieses Schallzeichen. Was gilt?', [
        wrong('Es will Steuerbord an Steuerbord vorbeifahren', V('5.c'), E('11.b')),
        right('Es ist manövrierunfähig', E('11.b')),
        right('Ich weiche ihm aus', E('11.c')),
      ], { sound: VIER_KURZE_TOENE }),
    ],
    reviewQuestions: [
      frage('1.8-w1', 'Ausserhalb des Genfersees: Du segelst und kommst einem Boot mit blau-weisser Flagge näher. Was tust du?', [
        right('Ich bleibe mindestens 50 m weg', E('9.a')),
        wrong('Ich halte Kurs, Segelschiffe haben Vortritt', V('4.d'), E('9.a')),
        right('Ich rechne mit Tauchern im Wasser', TAUCHERFLAGGE),
      ], { scene: still({ ...taucher, marks: [], boats: taucher.boats.map((b) => ({ ...b, label: undefined })) }, 'Ein Boot zeigt eine blau-weisse Flagge.') }),
      frage('1.8-w2', 'Du willst vom Land aus tauchen. Welche Flagge stellst du am Ufer auf?', [
        right('Eine blau-weisse', TAUCHERFLAGGE),
        wrong('Eine ganz rote', E('11.a'), TAUCHERFLAGGE),
        wrong('Eine rot-weisse', WELLENFLAGGE, TAUCHERFLAGGE),
      ]),
      frage('1.8-w3', 'Ein Messboot zeigt am Tag eine Flagge, oben rot und unten weiss. Wovor braucht es Schutz?', [
        wrong('Vor Tauchern unter dem Boot', TAUCHERFLAGGE, WELLENFLAGGE),
        wrong('Vor Booten, die Vortritt hätten', E('11.c'), WELLENFLAGGE),
        right('Vor den Wellen anderer Boote', WELLENFLAGGE),
      ]),
      frage('1.8-w4', 'Ein Schiff ist als schutzbedürftig vor Wellenschlag gekennzeichnet. Du fährst an ihm vorbei. Was gilt?', [
        wrong('Ab 50 m Abstand darf ich mein Tempo halten', E('9.a'), E('10.a')),
        right('Ich nehme Tempo weg und halte grossen Abstand', E('10.a')),
        wrong('Langsam fahren genügt, der Abstand ist frei', E('10.a'), E('10.a')),
      ]),
      frage('1.8-w5', 'Mit welchen Zeichen macht ein manövrierunfähiges Schiff auf sich aufmerksam?', [
        right('Mit einer geschwenkten roten Flagge', E('11.a')),
        right('Mit vier kurzen Tönen', E('11.b')),
        wrong('Mit zwei kurzen Tönen', V('5.c'), E('11.b')),
      ]),
      frage('1.8-w6', 'Ein manövrierunfähiges Motorboot treibt auf der Linie eines Kursschiffs. Was gilt?', [
        wrong('Das Motorboot muss ausweichen, wie sonst auch', V('4.a'), E('11.c')),
        wrong('Es zählt, wer das andere an Steuerbord hat', V('5.a'), E('11.c')),
        right('Das Kursschiff weicht aus', E('11.c')),
      ]),
    ],
  },
  {
    id: '1.9',
    title: 'Häfen und Landestellen',
    steps: [
      step('1.9-s1', 'An der Hafeneinfahrt gilt: Zuerst hinaus, dann hinein. Wer den Hafen verlässt, hat Vorrang vor dem, der hinein will.', [E('12.a')], hafen),
      step('1.9-s2', 'Zwei Ausnahmen gibt es: Will ein Vorrangschiff oder ein Schiff in Not hinein, hat dieses den Vorrang.', [E('12.a')], kursschiffFaehrtEin),
      step('1.9-s3', 'Vorrangschiffe und Schiffe in Not melden ihre Einfahrt früh genug mit «drei langen Tönen» an. Auf dem Genfersee gilt ein anderes Zeichen.', [E('12.b')], undefined, { sound: DREI_LANGE_TOENE }),
      step('1.9-s4', 'Willst du gar nicht in den Hafen, hältst du die Einfahrt frei: Du fährst nicht durch den Bereich, den andere zum Ein- und Ausfahren brauchen, und wartest auch nicht dort.', [E('12.c')]),
      step('1.9-s5', 'Vorrangschiffe legen an Landestellen an und ab. Dabei darfst du sie nicht behindern. Steht dort diese Tafel mit dem Zusatz «Ausgenommen Kursschiffe», darfst du nicht festmachen.', [E('12.d'), E('12.e')], landestelle),
      step('1.9-s6', 'Berufsfischer auf Fang dürfen dort trotzdem festmachen, wenn der Verkehr es zulässt und sie kein Vorrangschiff behindern. Der Genfersee hat für solche Landestellen eine eigene Regel.', [E('12.f')]),
    ],
    questions: [
      frage('1.9-q1', 'Motorboot B will in den Hafen, Motorboot A fährt gerade heraus. Was gilt?', [
        wrong('Wer einfährt, hat Vorrang', E('12.a'), E('12.a')),
        right('A hat Vorrang', E('12.a')),
        wrong('Es zählt, wer das andere an Steuerbord hat', V('5.a'), E('12.a')),
      ], { scene: still(hafen, 'Motorboot A fährt aus dem Hafen, Motorboot B fährt auf die Einfahrt zu.') }),
      frage('1.9-q2', 'Du fährst mit dem Motorboot aus dem Hafen. Wen musst du zuerst einfahren lassen?', [
        right('Ein Vorrangschiff', E('12.a')),
        wrong('Ein Segelschiff unter Segeln', V('4.d'), E('12.a')),
        right('Ein Schiff in Not', E('12.a')),
      ]),
      frage('1.9-q3', 'Ausserhalb des Genfersees: Vor dem Hafen hörst du dieses Schallzeichen. Was kann es bedeuten?', [
        right('Ein Vorrangschiff will einfahren', E('12.b')),
        right('Ein Schiff in Not will einfahren', E('12.b')),
        wrong('Ein Schiff meldet, dass es manövrierunfähig ist', E('11.b'), E('12.b')),
      ], { sound: DREI_LANGE_TOENE }),
      frage('1.9-q4', 'Du willst mit dem Motorboot am Hafen vorbeifahren. Was gilt vor der Einfahrt?', [
        wrong('Ich darf dort kurz auf Freunde warten', E('13.c'), E('12.c')),
        wrong('Ich darf durchfahren, wenn ich langsam bin', E('13.d'), E('12.c')),
        right('Ich halte den Bereich frei, den andere brauchen', E('12.c')),
      ]),
      frage('1.9-q5', 'Ein Kursschiff kommt zu seiner Landestelle, dein Motorboot ist in der Nähe. Was gilt?', [
        right('Ich darf es beim Anlegen nicht behindern', E('12.d')),
        wrong('Wer zuerst dort ist, hat Vorrang', E('12.a'), E('12.d')),
        right('Ich darf es auch beim Ablegen nicht behindern', E('12.d')),
      ]),
      frage('1.9-q6', 'Ausserhalb des Genfersees: Was gilt an dieser Landestelle?', [
        wrong('Mein Boot darf hier festmachen, bis ein Kursschiff kommt', E('12.d'), E('12.e')),
        right('Kursschiffe dürfen hier festmachen', E('12.e')),
        right('Berufsfischer auf Fang dürfen es unter Bedingungen', E('12.f')),
      ], { scene: tafelA9 }),
    ],
    reviewQuestions: [
      frage('1.9-w1', 'Ein Ruderboot fährt aus dem Hafen, ein Segelschiff unter Segeln will hinein. Was gilt?', [
        right('Das Ruderboot hat Vorrang', E('12.a')),
        wrong('Es zählt, von welcher Seite der Wind kommt', V('7.a'), E('12.a')),
        wrong('Das Segelschiff hat Vorrang vor dem Ruderboot', V('4.e2'), E('12.a')),
      ]),
      frage('1.9-w2', 'Ausserhalb des Genfersees: Womit kündigt ein Kursschiff an, dass es in den Hafen einfährt?', [
        wrong('Mit vier kurzen Tönen', E('11.b'), E('12.b')),
        right('Mit drei langen Tönen', E('12.b')),
        wrong('Mit zwei kurzen Tönen', V('5.c'), E('12.b')),
      ]),
      frage('1.9-w3', 'Du machst eine Badepause und treibst vor eine Hafeneinfahrt. Was tust du?', [
        right('Ich fahre aus dem Bereich der Einfahrt weg', E('12.c')),
        wrong('Ich bleibe, wenn mich andere gut sehen', E('1.b'), E('12.c')),
        wrong('Ich bleibe und weiche aus, sobald jemand kommt', E('1.a'), E('12.c')),
      ]),
      frage('1.9-w4', 'Ein Vorrangschiff will von der Landestelle ablegen, dein Boot treibt davor. Was tust du?', [
        wrong('Ich bleibe, sein Vorrang gilt erst auf dem See', V('4.a'), E('12.d')),
        right('Ich mache ihm Platz, damit es ungehindert ablegt', E('12.d')),
        wrong('Ich bleibe, bis es ein Schallzeichen gibt', E('12.b'), E('12.d')),
      ]),
      frage('1.9-w5', 'Ausserhalb des Genfersees: An einer Landestelle steht das Festmacheverbot mit dem Zusatz «Ausgenommen Kursschiffe». Wer darf festmachen?', [
        right('Ein Kursschiff', E('12.e')),
        wrong('Ein Segelschiff ohne Motor', V('4.d'), E('12.e')),
        wrong('Ein Motorboot, das kurz Gäste aussteigen lässt', E('13.c'), E('12.e')),
      ]),
      frage('1.9-w6', 'Ausserhalb des Genfersees: Ein Berufsfischer auf Fang will an einer Landestelle festmachen, die für Kursschiffe reserviert ist. Was muss dafür erfüllt sein?', [
        right('Der Verkehr lässt es zu', E('12.f')),
        wrong('Er meldet sich mit drei langen Tönen an', E('12.b'), E('12.f')),
        right('Kein Vorrangschiff wird behindert', E('12.f')),
      ]),
    ],
  },
  {
    id: '1.10',
    title: 'Uferzone',
    steps: [
      step('1.10-s1', 'Dem Ufer entlang liegen zwei Zonen: die innere Uferzone bis 150 m vom Ufer und daran anschliessend die äussere bis 300 m. Liegen Wasserpflanzen vor dem Ufer oder stehen Bauten im Wasser, misst du die 300 m von dort aus. Auf dem Bodensee gelten eigene Uferregeln.', [E('13.a'), E('13.b')], uferzonen),
      step('1.10-s2', 'Mit dem Motorschiff fährst du in die innere Uferzone, wenn du an- oder ablegst, still liegen willst oder durch eine Engstelle musst. Sonst bleibst du draussen. Und du nimmst den kürzesten Weg.', [E('13.c')], kuerzesterWeg),
      step('1.10-s3', 'In beiden Uferzonen fahren Motorschiffe höchstens 10 km/h.', [E('13.d')]),
      step('1.10-s4', 'Diese beiden Regeln binden einige nicht: Kursschiffe, die nach offiziellem Fahrplan fahren, sowie die Boote von Polizei, Zoll und Rettungskräften.', [E('13.e')]),
      step('1.10-s5', 'Frei unterwegs in der inneren Uferzone sind auch Boote mit einem Elektromotor bis 2 kW, Berufsfischer auf Fang und, mit Zustimmung der Behörde, Boote mit Schleppangel. Die 10 km/h gelten aber auch für sie.', [E('13.f'), E('13.g'), E('13.d')]),
      step('1.10-s6', 'In Schilf, Binsen und Seerosen fährst du nie hinein, mit keinem Boot. In der Regel bleibst du mindestens 25 m davon weg.', [E('13.h')], schilf),
    ],
    questions: [
      frage('1.10-q1', 'Ausserhalb des Bodensees: Wie weit reicht die innere Uferzone?', [
        wrong('Bis 50 m vom Ufer', E('9.a'), E('13.a')),
        right('Bis 150 m vom Ufer', E('13.a')),
        wrong('Bis 300 m vom Ufer', E('13.b'), E('13.a')),
      ]),
      frage('1.10-q2', 'Ausserhalb des Bodensees: Wo endet die äussere Uferzone?', [
        right('300 m vom Ufer entfernt', E('13.b')),
        wrong('150 m vom Ufer entfernt', E('13.a'), E('13.b')),
        right('300 m von Schilf entfernt, das vor dem Ufer liegt', E('13.b')),
      ]),
      frage('1.10-q3', 'Ausserhalb des Bodensees: Wozu darfst du mit einem Boot mit Benzinmotor in die innere Uferzone fahren?', [
        right('Um am Steg anzulegen', E('13.c')),
        wrong('Um dem Ufer entlang die Aussicht zu geniessen', E('13.d'), E('13.c')),
        right('Um still zu liegen', E('13.c')),
      ]),
      frage('1.10-q4', 'Ausserhalb des Bodensees: Dein Motorboot ist 200 m vom Ufer entfernt. Was gilt für dein Tempo?', [
        wrong('Es ist frei, die Grenze beginnt bei 150 m', E('13.a'), E('13.d')),
        wrong('Ich fahre höchstens 20 km/h', E('13.d'), E('13.d')),
        right('Ich fahre höchstens 10 km/h', E('13.d')),
      ]),
      frage('1.10-q5', 'Ausserhalb des Bodensees: Dein Boot hat einen Elektromotor mit 2 kW. Was gilt in der inneren Uferzone?', [
        wrong('Ich darf schneller als 10 km/h fahren', E('13.e'), E('13.d')),
        right('Ich darf auch dem Ufer entlangfahren', E('13.f')),
        wrong('Ich darf in Schilf hineinfahren', E('13.f'), E('13.h')),
      ]),
      frage('1.10-q6', 'Ausserhalb des Bodensees: Wer darf in der inneren Uferzone schneller als 10 km/h fahren?', [
        right('Ein Kursschiff nach offiziellem Fahrplan', E('13.e')),
        right('Ein Boot der Rettungskräfte', E('13.e')),
        wrong('Ein Berufsfischer auf Fang', E('13.g'), E('13.d')),
      ]),
      frage('1.10-q7', 'Ausserhalb des Bodensees: Vor dem Ufer wächst Schilf. Was gilt für dein Boot?', [
        right('Hineinfahren ist verboten', E('13.h')),
        wrong('Vorgeschrieben sind mindestens 50 m Abstand', E('9.a'), E('13.h')),
        right('In der Regel halte ich mindestens 25 m Abstand', E('13.h')),
      ], { scene: still({ ...schilf, marks: schilf.marks!.slice(0, 2) }, 'Ein Motorboot fährt an einem Schilfbestand vorbei.') }),
      frage('1.10-q8', 'Ausserhalb des Bodensees: Wer darf der inneren Uferzone entlangfahren, ohne anlegen zu wollen?', [
        wrong('Ein Boot mit Benzinmotor, das höchstens 10 km/h fährt', E('13.d'), E('13.c')),
        right('Ein Berufsfischer auf Fang', E('13.g')),
        right('Ein Boot mit Schleppangel und Zustimmung der Behörde', E('13.g')),
      ]),
    ],
    reviewQuestions: [
      frage('1.10-w1', 'Ausserhalb des Bodensees: Dein Boot liegt 120 m vom Ufer entfernt. Wo bist du?', [
        right('In der inneren Uferzone', E('13.a')),
        wrong('In der äusseren Uferzone', E('13.b'), E('13.a')),
        wrong('Ausserhalb der Uferzonen', E('13.b'), E('13.a')),
      ]),
      frage('1.10-w2', 'Ausserhalb des Bodensees: Vor dem Ufer liegt ein breiter Schilfgürtel. Von wo aus misst du die 300 m der äusseren Uferzone?', [
        wrong('Vom Ende der inneren Uferzone aus', E('13.a'), E('13.b')),
        wrong('Von der ersten Boje aus', TAFEL_E5, E('13.b')),
        right('Vom Schilf aus', E('13.b')),
      ]),
      frage('1.10-w3', 'Ausserhalb des Bodensees: Du willst mit dem Motorboot am Steg anlegen. Wie fährst du durch die innere Uferzone?', [
        wrong('Im weiten Bogen, damit die Wellen klein bleiben', E('10.a'), E('13.c')),
        right('Auf dem kürzesten Weg', E('13.c')),
        right('Mit höchstens 10 km/h', E('13.d')),
      ]),
      frage('1.10-w4', 'Ausserhalb des Bodensees: Am Ufer gibt es weder Schilf noch Bauten im Wasser. Wo gelten für dein Motorboot höchstens 10 km/h?', [
        right('100 m vom Ufer entfernt', E('13.d')),
        right('250 m vom Ufer entfernt', E('13.d')),
        wrong('400 m vom Ufer entfernt', E('13.b'), E('13.d'), E('13.b')),
      ]),
      frage('1.10-w5', 'Ausserhalb des Bodensees: Ein Polizeiboot fährt mit 30 km/h durch die innere Uferzone. Was gilt?', [
        wrong('Das darf es erst mit blauem Blinklicht', V('3.a'), E('13.e')),
        right('Das darf es, die 10 km/h binden die Polizei nicht', E('13.e')),
        wrong('Auch für die Polizei gelten höchstens 10 km/h', E('13.d'), E('13.e')),
      ]),
      frage('1.10-w6', 'Ausserhalb des Bodensees: Dein Boot hat einen Elektromotor mit 4 kW. Was gilt in der inneren Uferzone?', [
        wrong('Ich darf dort frei fahren, weil es elektrisch fährt', E('13.f'), E('13.f'), E('13.c')),
        right('Ich darf auf dem kürzesten Weg anlegen', E('13.c')),
        wrong('Ich darf dort auch zum Anlegen nicht hinein', E('13.b'), E('13.c')),
      ]),
      frage('1.10-w7', 'Ausserhalb des Bodensees: Du willst mit deinem Benzinmotor in der inneren Uferzone mit der Schleppangel fischen und dabei dem Ufer entlangfahren. Was brauchst du?', [
        right('Die Zustimmung der zuständigen Behörde', E('13.g')),
        wrong('Eine Ausbildung als Berufsfischer', V('4.c'), E('13.g')),
        wrong('Ein Tempo von höchstens 10 km/h', E('13.d'), E('13.g')),
      ]),
      frage('1.10-w8', 'Ausserhalb des Bodensees: Du möchtest Seerosen aus der Nähe anschauen. Was gilt?', [
        wrong('Mit höchstens 10 km/h darf ich hineinfahren', E('13.d'), E('13.h')),
        wrong('Mit einem Ruderboot darf ich hineinfahren', E('13.c'), E('13.h')),
        right('In der Regel bleibe ich mindestens 25 m weg', E('13.h')),
      ]),
    ],
  },
  {
    id: '1.11',
    title: 'Wasserski und Wakesurfen',
    steps: [
      step('1.11-s1', 'Wasserski fahren, wakesurfen oder dich auf einem aufblasbaren Gerät ziehen lassen darfst du bei Tag und klarer Sicht. Frühestens um 08.00 Uhr geht es los, spätestens um 21.00 Uhr ist Schluss. Bodensee und Genfersee haben eigene Regeln.', [E('14.a')]),
      step('1.11-s2', 'In den Uferzonen ist das verboten – ausser in bewilligten Startgassen und auf Wasserflächen, die eigens dafür reserviert sind. Du erkennst sie an gelben, kugelförmigen Bojen und an der blauen Tafel am Ufer.', [E('14.b'), TAFEL_E5], startgasse),
      step('1.11-s3', 'Wer das Boot steuert, schaut nach vorne. Deshalb muss eine geeignete zweite Person an Bord sein, die das Seil und die Gezogenen im Auge behält. Und die Gezogenen müssen an Bord Platz finden, ohne dass zu viele Personen auf dem Schiff sind.', [E('14.c'), E('14.h')]),
      step('1.11-s4', 'Das Boot, die Wasserskifahrer und gezogene Geräte bleiben mindestens 50 m von anderen Schiffen und von Badenden weg.', [E('14.d')], wasserskiAbstand),
      step('1.11-s5', 'Das Schleppseil darf nicht dehnbar sein, und du ziehst es nicht leer hinter dir her. Höchstens zwei Fahrer oder Geräte hängen gleichzeitig am Boot. Fluggeräte wie Drachenfallschirme sind verboten.', [E('14.e'), E('14.f'), E('14.g')]),
    ],
    questions: [
      frage('1.11-q1', 'Ausserhalb von Bodensee und Genfersee: Wann darfst du Wasserski fahren?', [
        wrong('Um 07.00 Uhr bei klarer Sicht', E('14.a'), E('14.a')),
        right('Um 09.00 Uhr bei klarer Sicht', E('14.a')),
        wrong('Um 10.00 Uhr bei dichtem Nebel', E('14.a'), E('14.a')),
      ]),
      frage('1.11-q2', 'Ausserhalb des Bodensees: Wo darfst du in der Uferzone Wasserski fahren?', [
        right('In einer bewilligten Startgasse', E('14.b')),
        wrong('Überall, wenn das Boot höchstens 10 km/h fährt', E('13.d'), E('14.b')),
        right('Auf einer eigens dafür gekennzeichneten Fläche', E('14.b')),
      ]),
      frage('1.11-q3', 'Ausserhalb des Bodensees: Womit ist in der Uferzone eine Fläche für Wasserski gekennzeichnet?', [
        right('Mit gelben, kugelförmigen Bojen', TAFEL_E5),
        right('Mit einer blauen Tafel am Ufer', TAFEL_E5),
        wrong('Mit einer blau-weissen Flagge am Ufer', TAUCHERFLAGGE, TAFEL_E5),
      ]),
      frage('1.11-q4', 'Du steuerst das Boot und ziehst eine Wasserskifahrerin. Wer muss noch an Bord sein?', [
        wrong('Eine zweite Person mit Führerausweis', E('14.c'), E('14.c')),
        wrong('Niemand, wenn ich selbst zurückschaue', E('14.c'), E('14.c')),
        right('Jemand Geeignetes, der Seil und Fahrerin beobachtet', E('14.c')),
      ]),
      frage('1.11-q5', 'Du ziehst einen Wasserskifahrer. Welcher Abstand zu Badenden ist vorgeschrieben?', [
        wrong('Mindestens 25 m', E('13.h'), E('14.d')),
        right('Mindestens 50 m', E('14.d')),
        wrong('Mindestens 150 m', E('2.a'), E('14.d')),
      ]),
      frage('1.11-q6', 'Was gilt für das Schleppseil beim Wasserskifahren?', [
        right('Es darf sich nicht dehnen', E('14.e')),
        wrong('Es muss mindestens 50 m lang sein', E('14.d'), E('14.e'), E('14.d')),
        right('Leer gehört es aus dem Wasser', E('14.e')),
      ]),
      frage('1.11-q7', 'Was darfst du mit deinem Motorboot ziehen?', [
        wrong('Einen Drachenfallschirm mit einer Person', E('14.f'), E('14.g')),
        right('Zwei Wasserskifahrer gleichzeitig', E('14.f')),
        wrong('Drei aufblasbare Geräte gleichzeitig', E('14.a'), E('14.f')),
      ]),
      frage('1.11-q8', 'Dein Boot ist für vier Personen zugelassen, drei sind an Bord. Was gilt beim Wasserskifahren?', [
        wrong('Ich darf zwei Personen gleichzeitig ziehen', E('14.f'), E('14.h')),
        right('Ich darf eine Person ziehen', E('14.h')),
        right('Wer gezogen wird, muss an Bord Platz finden', E('14.h')),
      ]),
    ],
    reviewQuestions: [
      frage('1.11-w1', 'Ausserhalb von Bodensee und Genfersee: An einem klaren Sommerabend ist es um 21.15 Uhr noch hell. Was gilt fürs Wakesurfen?', [
        right('Es ist zu spät, um 21.00 Uhr ist Schluss', E('14.a')),
        wrong('Es ist erlaubt, solange es hell ist', E('14.a'), E('14.a')),
        wrong('Es ist erlaubt, die Zeiten betreffen Wasserski', E('14.a'), E('14.a')),
      ]),
      frage('1.11-w2', 'Ausserhalb des Bodensees: Du willst 200 m vom Ufer entfernt wakesurfen. Dort ist weder eine Startgasse noch eine dafür gekennzeichnete Fläche. Was gilt?', [
        wrong('Es ist erlaubt, weil es kein Schleppseil gibt', E('14.e'), E('14.b')),
        wrong('Es ist ab 150 m vom Ufer erlaubt', E('13.a'), E('14.b')),
        right('Es ist hier verboten', E('14.b')),
      ]),
      frage('1.11-w3', 'Ausserhalb des Bodensees: Am Ufer steht diese Tafel, davor liegen gelbe Bojen. Was gilt hier?', [
        wrong('Wasserskifahren ist hier verboten', E('14.b'), TAFEL_E5),
        right('Wasserskifahren ist hier erlaubt', TAFEL_E5),
        wrong('Hier wird vom Land aus getaucht', TAUCHERFLAGGE, TAFEL_E5),
      ], { scene: tafelE5 }),
      frage('1.11-w4', 'Worauf achtet die Begleitperson beim Wasserskifahren?', [
        right('Auf das Schleppseil', E('14.c')),
        right('Auf die gezogenen Personen', E('14.c')),
        wrong('Auf den Kurs, damit ich zurückschauen kann', E('1.b'), E('14.c')),
      ]),
      frage('1.11-w5', 'Von wem muss dein Boot mit einem Wasserskifahrer im Schlepp mindestens 50 m wegbleiben?', [
        right('Von einem Ruderboot', E('14.d')),
        wrong('Von seinem eigenen Wasserskifahrer', E('14.e'), E('14.d')),
        right('Von Badenden', E('14.d')),
      ]),
      frage('1.11-w6', 'Dein Wasserskifahrer steigt zurück ins Boot. Was machst du mit dem Seil, bevor du weiterfährst?', [
        wrong('Ich lasse es zum Trocknen hinter mir herziehen', E('14.e'), E('14.e')),
        right('Ich hole es ein', E('14.e')),
        wrong('Ich ersetze es durch ein dehnbares Seil', E('14.e'), E('14.e')),
      ]),
      frage('1.11-w7', 'Drei Freunde wollen gleichzeitig hinter deinem Boot Wasserski fahren. Was gilt?', [
        wrong('Es geht, wenn jemand sie beobachtet', E('14.c'), E('14.f')),
        wrong('Es geht, wenn an Bord Platz für sie ist', E('14.h'), E('14.f')),
        right('Höchstens zwei darf ich gleichzeitig ziehen', E('14.f')),
      ]),
      frage('1.11-w8', 'Ein Gast will sich von deinem Boot mit einem Flugdrachen in die Luft ziehen lassen. Was gilt?', [
        right('Das ist verboten', E('14.g')),
        wrong('Das ist ausserhalb der Uferzonen erlaubt', E('14.b'), E('14.g')),
        wrong('Das ist mit einer Begleitperson an Bord erlaubt', E('14.c'), E('14.g')),
      ]),
      frage('1.11-w9', 'Laut Schiffsausweis trägt dein Boot höchstens fünf Personen, und fünf sind an Bord. Jemand vom Steg will sich ziehen lassen. Was gilt?', [
        wrong('Es geht, wer gezogen wird, zählt nicht mit', E('14.f'), E('14.h')),
        right('Zuerst muss an Bord ein Platz frei werden', E('14.h')),
        wrong('Es geht, solange ich höchstens zwei ziehe', E('14.f'), E('14.h')),
      ]),
    ],
  },
  {
    id: '1.12',
    title: 'Segelbretter und Tauchscooter',
    steps: [
      step('1.12-s1', 'Auch mit Segelbrettern und Drachensegelbrettern bist du bei Tag und klarer Sicht unterwegs, und zwar zwischen 08.00 und 21.00 Uhr.', [E('14.i')]),
      step('1.12-s2', 'Für Drachensegelbretter kann die Behörde in den Uferzonen bestimmte Startgassen vorschreiben. Diese Tafel am Ufer kann sie anzeigen. Auf dem Bodensee sind Drachensegelbretter bloss in Uferbereichen erlaubt, die die Behörde bewilligt hat.', [E('14.j'), E('14.k')], tafelE5ter),
      step('1.12-s3', 'Ein Tauchscooter zieht Taucher unter Wasser vorwärts, dafür ist er grundsätzlich da. In der Freizeit ist er nicht erlaubt: Benützen dürfen ihn Taucher von Behörden, Polizei, Armee und Rettungsdiensten sowie Taucher, die damit gewerblich arbeiten oder forschen. Bodensee und Genfersee haben eigene Regeln für motorisierte Wassergeräte.', [E('14.l'), E('14.m')]),
    ],
    questions: [
      frage('1.12-q1', 'Ausserhalb des Bodensees: Wann darfst du mit dem Segelbrett fahren?', [
        wrong('Um 06.30 Uhr bei klarer Sicht', E('14.i'), E('14.i')),
        right('Um 08.30 Uhr bei klarer Sicht', E('14.i')),
        wrong('Um 22.00 Uhr bei Vollmond', E('14.i'), E('14.i')),
      ]),
      frage('1.12-q2', 'Ausserhalb des Bodensees: Was kann die Behörde für Drachensegelbretter in den Uferzonen festlegen?', [
        right('Dass sie dort bewilligte Startgassen benützen müssen', E('14.j')),
        wrong('Dass sie dort auch nachts fahren dürfen', E('14.i'), E('14.i')),
        wrong('Dass sie dort ein Begleitschiff brauchen', E('2.a'), E('14.j')),
      ]),
      frage('1.12-q3', 'Ausserhalb des Bodensees: Was zeigt diese Tafel am Ufer an?', [
        wrong('Eine Startgasse für Wasserski', TAFEL_E5, E('14.k')),
        wrong('Ein Verbot für Drachensegelbretter', E('14.j'), E('14.k')),
        right('Eine Startgasse für Drachensegelbretter', E('14.k')),
      ], { scene: tafelE5ter }),
      frage('1.12-q4', 'Ausserhalb von Bodensee und Genfersee: Was gilt für Tauchscooter?', [
        right('Sie sind grundsätzlich für die Fahrt unter Wasser da', E('14.l')),
        wrong('Mit Tauchbrevet darf ich sie in der Freizeit benützen', E('14.m'), E('14.m')),
        right('Taucher der Polizei dürfen sie benützen', E('14.m')),
      ]),
    ],
    reviewQuestions: [
      frage('1.12-w1', 'Ausserhalb des Bodensees: Es ist 14.00 Uhr, und dichter Nebel liegt über dem See. Was gilt für dein Drachensegelbrett?', [
        wrong('Ich darf fahren, es ist ja Tag', E('14.i'), E('14.i')),
        wrong('Ich darf in Ufernähe fahren', E('14.j'), E('14.i')),
        right('Ich darf jetzt nicht fahren', E('14.i')),
      ]),
      frage('1.12-w2', 'Ausserhalb des Bodensees: Du willst in der Uferzone mit dem Drachensegelbrett starten. Womit musst du rechnen?', [
        wrong('Mit einem allgemeinen Verbot in jeder Uferzone', E('14.b'), E('14.j')),
        right('Mit vorgeschriebenen Startgassen', E('14.j')),
        right('Mit einer blauen Tafel, die eine Startgasse anzeigt', E('14.k')),
      ]),
      frage('1.12-w3', 'Ausserhalb des Bodensees: Welche Tafel am Ufer kann eine Startgasse für Drachensegelbretter anzeigen?', [
        right('Eine blaue mit Drachen und Fahrer', E('14.k')),
        wrong('Eine blaue mit Wasserskifahrer', TAFEL_E5, E('14.k')),
        wrong('Eine rot-weisse mit Querstrich', E('12.e'), E('14.k')),
      ]),
      frage('1.12-w4', 'Ausserhalb von Bodensee und Genfersee: Wofür ist ein Tauchscooter grundsätzlich gedacht?', [
        wrong('Zum Ziehen von Wasserskifahrern', E('14.f'), E('14.l')),
        right('Zur Fortbewegung unter Wasser', E('14.l')),
        wrong('Zum Fahren an der Oberfläche', E('14.a'), E('14.l')),
      ]),
      frage('1.12-w5', 'Ausserhalb von Bodensee und Genfersee: Wer darf einen Tauchscooter benützen?', [
        right('Ein Taucher, der damit gewerblich arbeitet', E('14.m')),
        right('Eine Taucherin, die ihn für die Forschung einsetzt', E('14.m')),
        wrong('Ein Taucher in den Ferien', E('14.l'), E('14.m')),
      ]),
    ],
  },
]
