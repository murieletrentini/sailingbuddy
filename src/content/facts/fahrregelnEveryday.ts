import type { Fact } from './fact.ts'

/**
 * Faktenregister, Kapitel «Fahrregeln», everyday rules around Vortritt:
 * book Ziff. 419.1, 419.2 and 419.9 to 419.14 (pp. 60 to 64), the signals they rely on
 * (Ziff. 504.5, 519, 524.2, 526, 530) and the term Strandboot (Ziff. 201).
 * Book: VKS «Gute Fahrt auf schweizerischen Gewässern», 15th edition 2025.
 * Checked on 2026-12-26 against the BSV (SR 747.201.1), fedlex consolidation of 1 January 2022,
 * still the newest on fedlex that day. Claims are our own words (ADR 0002, ADR 0003).
 */

type Source = [ziffer: string, page: number, scan: string]

const Z1: Source = ['419.1', 60, '59']
const Z2: Source = ['419.2', 61, '60']
const Z9: Source = ['419.9', 62, 'r-012']
const Z10: Source = ['419.10', 62, 'r-012']
const Z11: Source = ['419.11', 62, 'r-012']
const Z12: Source = ['419.12', 63, '62']
const Z13: Source = ['419.13', 63, '62']
const Z14: Source = ['419.14', 63, '62']
const Z14b: Source = ['419.14', 64, '63']

const BODENSEE = 'Bodensee: see Ziff. 902.5'

const fact = (id: string, [ziffer, page, scan]: Source, bsv: Fact['source']['bsv'], claim: string, extra: Partial<Fact> = {}): Fact => ({
  id,
  claim,
  category: 'both',
  source: { book: { ziffer, page, scan, reading: 'clear' }, bsv },
  check: { result: 'match' },
  status: 'verified',
  ...extra,
})

export const everydayFacts: Fact[] = [
  // Ziff. 419.1 and 419.2: general and special rules
  fact('fahrregeln.419-1.a', Z1, { art: '41', abs: 1 }, 'The skipper chooses a speed that lets them meet their duties in traffic at any moment.', {
    except: ['Bodensee: also at most 40 km/h (Ziff. 902.5)'],
    note: 'Ziff. 419.1 has no pointer to the Bodensee; the top speed there is stated only in Ziff. 902.5 (p. 124).',
  }),
  fact('fahrregeln.419-1.b', Z1, { art: '41', abs: 1 }, 'Every manoeuvre is carried out clearly and in good time.'),
  fact('fahrregeln.419-1.c', Z1, { art: '41', abs: 2 }, 'A change of course or speed must not create a danger of collision.'),
  fact('fahrregeln.419-1.d', Z1, { art: '41' }, 'Whoever cannot steer a vessel safely, because of physical or mental impairment, alcohol or another reason, must not steer it.', {
    check: { result: 'gap', note: 'BSV Art. 41 Abs. 3 was repealed in 2014. The book keeps the rule in Ziff. 419.1 and repeats it, on the basis of other law, in Ziff. 406.6.' },
  }),
  fact('begriffe.201.strandboot', ['201', 20, 'r-004'], { art: '2', abs: 1, bst: 'a', ziff: 20 }, 'A Strandboot is an inflatable bathing or leisure craft with one connected air chamber, made of unreinforced material without a carrier fabric; air mattresses and swimming aids count as Strandboote.', {
    note: 'Needed to understand Ziff. 419.2.',
  }),
  fact('fahrregeln.419-2.a', Z2, { art: '42' }, 'Vessels shorter than 2.50 m, Strandboote and the like may only be used in the inner Uferzone (150 m) or at most 150 m from a vessel that accompanies them.', {
    except: ['Bodensee: its Uferzone is defined differently (Ziff. 902.5)', 'Genfersee: unregistered vessels up to 300 m from the shore (Ziff. 901.2)'],
  }),

  // Ziff. 419.9 to 419.11: divers, waves, vessels that cannot manoeuvre
  fact('fahrregeln.419-9.a', Z9, { art: '49' }, 'Vessels keep at least 50 m from vessels and from places on land that show the Taucherflagge.', {
    except: ['Genfersee: at least 100 m (RSG Art. 78 para. 2)'],
    note: 'The book does not mention the Genfersee distance: Ziff. 901.8 only lists where diving is banned. Found in the blind check of 2026-12-26, in the RSG of 1 June 2019. The Lektion says that the lake has its own rule, without the figure.',
  }),
  fact('zeichen.519.a', ['519', 86, '85'], { art: '32' }, 'The Taucherflagge is blue and white. It stands on land when people dive from land, and on the vessel, visible from all sides, when they dive from the water.', {
    note: 'The BSV calls it a board showing letter A of the international flag code: white half at the pole, swallow-tailed blue half. Lighting it at night is left for Kap. 500.',
  }),
  fact('fahrregeln.419-10.a', Z10, { art: '50' }, 'Near a vessel marked as needing protection from Wellenschlag, others slow down suitably and keep as far away as possible.'),
  fact('zeichen.504-5.a', ['504.5', 74, '73'], { art: '28', bst: 'b' }, 'By day, a vessel on a special task that must be protected from Wellenschlag shows a flag with a red upper and a white lower half, with permission of the authority.', {
    note: 'Two flags, red above white, are also possible. The night lights are left for Kap. 500.',
  }),
  fact('fahrregeln.419-11.a', Z11, { art: '51', abs: 1 }, 'A vessel that cannot manoeuvre swings a light or a red flag when other vessels come near.'),
  fact('fahrregeln.419-11.b', Z11, { art: '51', abs: 1 }, 'A vessel that cannot manoeuvre may also give «vier kurze Töne».'),
  fact('fahrregeln.419-11.c', Z11, { art: '51', abs: 2 }, 'All other vessels give way to a vessel that cannot manoeuvre.'),

  // Ziff. 419.12: harbours and Landestellen
  fact('fahrregeln.419-12.a', Z12, { art: '52', abs: 1 }, 'A vessel leaving a harbour has priority over one entering, unless the entering one is a Vorrangschiff or in distress.'),
  fact('fahrregeln.419-12.b', Z12, { art: '52', abs: 1 }, 'A Vorrangschiff or a vessel in distress announces in good time that it is entering a harbour, with «drei lange Töne».', {
    except: ['Genfersee: another signal (Ziff. 901.4)'],
  }),
  fact('fahrregeln.419-12.c', Z12, { art: '52', abs: 2 }, 'A vessel that does not want to enter the harbour must neither cross nor stay in the area others need to enter or leave.', {
    note: 'The BSV exempts Berufsfischer at work under conditions (Abs. 4); see fahrregeln.419-12.f.',
  }),
  fact('fahrregeln.419-12.d', Z12, { art: '52', abs: 3 }, 'A Vorrangschiff that wants to land at or leave a Landestelle must not be hindered.'),
  fact('fahrregeln.419-12.e', Z12, { art: '52', abs: 3 }, 'Mooring is forbidden at a Landestelle marked with sign A.9 and the extra plate «Ausgenommen Kursschiffe»; Kursschiffe are exempt.', {
    except: ['Genfersee: another sign (Ziff. 901.4)'],
    note: 'Sign A.9: Ziff. 526, p. 94.',
  }),
  fact('fahrregeln.419-12.f', Z12, { art: '52', abs: 4 }, 'Berufsfischer at work are exempt from this mooring ban if the traffic allows it and no Vorrangschiff is hindered.', {
    except: ['Genfersee: another sign (Ziff. 901.4)'],
    check: { result: 'gap', note: 'The BSV exempts them from the harbour area rule (Abs. 2) and all of Abs. 3; the book names the exemption only after the mooring ban. Only that part is taught.' },
  }),

  // Ziff. 419.13: Uferzone
  fact('fahrregeln.419-13.a', Z13, { art: '53', abs: 1 }, 'The inner Uferzone reaches up to 150 m from the shore.', { except: [BODENSEE] }),
  fact('fahrregeln.419-13.b', Z13, { art: '53', abs: 1 }, 'The outer Uferzone lies outside the inner one and reaches up to 300 m from the shore, from water plants in front of the shore, or from structures in the water.', {
    except: [BODENSEE],
  }),
  fact('fahrregeln.419-13.c', Z13, { art: '53', abs: 1, bst: 'a' }, 'Motorschiffe may enter the inner Uferzone only to land or leave, to lie still or to pass narrows, and take the shortest way.', {
    except: [BODENSEE, 'fahrregeln.419-13.e', 'fahrregeln.419-13.f', 'fahrregeln.419-13.g'],
  }),
  fact('fahrregeln.419-13.d', Z13, { art: '53', abs: 1, bst: 'b' }, 'Motorschiffe go no faster than 10 km/h in the inner and the outer Uferzone.', {
    except: [BODENSEE, 'fahrregeln.419-13.e'],
    check: { result: 'gap', note: 'BSV Art. 53 Abs. 4 lets the authority limit the 10 km/h to the inner Uferzone in special places; the book does not mention it.' },
  }),
  fact('fahrregeln.419-13.e', Z13, { art: '53', abs: 1 }, 'The two Uferzone rules for Motorschiffe do not apply to Kursschiffe on their official timetable, nor to vessels of the police, customs and rescue services.', {
    except: [BODENSEE],
  }),
  fact('fahrregeln.419-13.f', Z13, { art: '53', abs: 2, bst: 'a' }, 'Vessels with an electric engine of at most 2 kW are not bound to the limited purposes in the inner Uferzone; the 10 km/h still apply to them.', {
    except: [BODENSEE],
  }),
  fact('fahrregeln.419-13.g', Z13, { art: '53', abs: 2, bst: 'b+c' }, 'Berufsfischer at work, and vessels trolling (Schleppangel) with the consent of the authority, are not bound to the limited purposes in the inner Uferzone; the 10 km/h still apply to them.', {
    except: [BODENSEE],
  }),
  fact('fahrregeln.419-13.h', Z13, { art: '53', abs: 3 }, 'Stands of water plants such as reeds, rushes and water lilies must not be entered; as a rule at least 25 m distance is kept.', {
    except: ['Bodensee: its Uferzone is also measured from the reeds (Ziff. 902.5)'],
  }),

  // Ziff. 419.14: water-skiing and wakesurfing
  fact('fahrregeln.419-14.a', Z14, { art: '54', abs: 1 }, 'Water-skiing, wakesurfing and riding towed inflatables are allowed only by day and in clear visibility, from 08.00 to 21.00 at the most.', {
    except: ['Bodensee: no limit by the clock (Ziff. 902.5)', 'Genfersee: own rule without times (Ziff. 901.6)'],
  }),
  fact('fahrregeln.419-14.b', Z14, { art: '54', abs: 2 }, 'In the Uferzonen, water-skiing and wakesurfing are forbidden outside approved Startgassen and marked areas that serve only this purpose.', {
    except: [BODENSEE],
    note: 'On the Langensee and Luganersee some bays have local rules (Ziff. 904.6).',
  }),
  fact('zeichen.524-2.a', ['524.2', 91, '90'], { art: '37', abs: 3 }, 'Areas and Startgassen in the Uferzonen approved for water-skiing and wakesurfing are marked with yellow spherical buoys and with sign E.5 on the shore, which is blue and shows a water-skier.', {
    except: [BODENSEE],
    note: 'Look of sign E.5: Ziff. 530, p. 98.',
  }),
  fact('fahrregeln.419-14.c', Z14, { art: '54', abs: 3 }, 'The skipper of the towing vessel must have a suitable person with them who watches the rope and the towed persons.'),
  fact('fahrregeln.419-14.d', Z14, { art: '54', abs: 4 }, 'The towing vessel, the water-skier and towed devices keep at least 50 m from other vessels and from bathers.'),
  fact('fahrregeln.419-14.e', Z14b, { art: '54', abs: 4 }, 'The tow rope must not be elastic and must not be dragged empty through the water.'),
  fact('fahrregeln.419-14.f', Z14b, { art: '54', abs: 5 }, 'At most two water-skiers or devices may be towed at the same time.'),
  fact('fahrregeln.419-14.g', Z14b, { art: '54', abs: 6 }, 'Towing flying devices such as kites and parasails is forbidden.'),
  fact('fahrregeln.419-14.h', Z14b, { art: '54', abs: 7 }, 'There must be room on the towing vessel for the towed persons, without exceeding the number of persons in the Schiffsausweis.'),

  // Ziff. 419.14: Segelbretter, Drachensegelbretter, Tauchscooter
  fact('fahrregeln.419-14.i', Z14b, { art: '54', abs: 1 }, 'Segelbretter and Drachensegelbretter may be used only by day and in clear visibility, from 08.00 to 21.00 at the most.', {
    except: ['Bodensee: Drachensegelbretter only in approved shore areas (Ziff. 902.5)'],
  }),
  fact('fahrregeln.419-14.j', Z14b, { art: '54', abs: 2, bst: 'ter' }, 'The authority can limit Drachensegelbretter in the Uferzonen to approved and marked Startgassen.', { except: [BODENSEE] }),
  fact('fahrregeln.419-14.k', Z14b, { art: '37', abs: 6 }, 'Startgassen for Drachensegelbretter can be marked with sign E.5ter on the shore, which shows a kite and a rider.', {
    except: [BODENSEE],
    note: 'Look of sign E.5ter: Ziff. 530, p. 98.',
  }),
  fact('fahrregeln.419-14.l', Z14b, { art: '54a', abs: 1 }, 'A Tauchscooter is in principle only for moving under water.', {
    except: ['Bodensee: bans Aqua-Scooter and the like (Ziff. 902.5)', 'Genfersee: bans Wasserscooter and the like (Ziff. 901.9)'],
    note: 'Whether those bans cover Tauchscooter is not stated, so the Fragen exclude both lakes.',
  }),
  fact('fahrregeln.419-14.m', Z14b, { art: '54a', abs: 2 }, 'Only divers of an authority, the police, the army or a rescue service, divers who work with it commercially, and divers who use it for research may use a Tauchscooter.', {
    except: ['Bodensee: bans Aqua-Scooter and the like (Ziff. 902.5)', 'Genfersee: bans Wasserscooter and the like (Ziff. 901.9)'],
    note: 'Whether those bans cover Tauchscooter is not stated, so the Fragen exclude both lakes.',
  }),
  fact('fahrregeln.419-14.n', Z14b, { art: '54a', abs: 1 }, 'A Tauchscooter may move at the surface only for rescue, or over short distances to get into or out of the water.', {
    notTaught: 'Detail for professional users; the Lektion teaches only the main points (user decision 2026-12-26).',
  }),
]
