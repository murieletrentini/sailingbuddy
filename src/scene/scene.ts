/** Szene: an animated situation that shows a rule in action, described as data (GLOSSARY). */

export type BoatKind = 'motor' | 'sail' | 'row' | 'kursschiff' | 'gueterschiff' | 'fischer' | 'segelbrett' | 'schleppverband' | 'strandboot' | 'wasserski'

/** Flags a boat or a place on land shows; colours as in the book (Ziff. 419.11, 504.5, 519). */
export type FlagKind = 'taucher' | 'wellenschlag' | 'rot'

/** Schifffahrtszeichen drawn in a Szene (book Ziff. 526, 530). */
export type SignKind = 'A.9' | 'E.5' | 'E.5ter'

export interface Point {
  x: number
  y: number
}

export interface SceneBoat {
  id: string
  kind: BoatKind
  /** Where the boat is at the start; the scene is 100 × 100 units, north up. */
  from: Point
  /** Where it ends after the animation. */
  to: Point
  /** For sailing boats: the side the Grosssegel is on (the wind comes from the other side). */
  sail?: 'backbord' | 'steuerbord'
  /** Optional waypoint to show an evasive move. */
  via?: Point
  label?: string
  /** A flag the boat shows; the red one is swung. */
  flag?: FlagKind
}

/** Something in a Szene that is not a boat and does not move. */
export type SceneMark =
  | { kind: 'plants'; at: Point; label?: string }
  /** A harbour in the shore: two Molen with the entrance between them, open towards the lake (up). */
  | { kind: 'harbour'; at: Point }
  /** A Landestelle reaching out from the shore. */
  | { kind: 'landing'; at: Point; label?: string }
  | { kind: 'flag'; flag: FlagKind; at: Point; label?: string }
  | { kind: 'sign'; sign: SignKind; at: Point; plate?: string }
  | { kind: 'buoy'; at: Point }
  /** A distance the Szene teaches; its length must match the scale. */
  | { kind: 'distance'; from: Point; to: Point; metres: number }

export interface Scene {
  /** German description for screen readers and reduced motion. */
  alt: string
  boats: SceneBoat[]
  /** Direction the wind blows towards, in degrees (0 = north), if wind matters. */
  windTowards?: number
  /** The boat that must give way, highlighted in the Szene. */
  givesWay?: string
  /** The Fakt the highlight follows from. */
  factId?: string
  /** Land below this height; with `zones`, the inner and outer Uferzone are marked. */
  shore?: { y: number; zones?: boolean }
  /** Scale, for Szenen that teach a distance. */
  metresPerUnit?: number
  marks?: SceneMark[]
}

const INNER_UFERZONE_M = 150
const OUTER_UFERZONE_M = 300

/** Heights where the inner and the outer Uferzone end (book Ziff. 419.13), if the Szene shows them. */
export function uferzoneLines(scene: Scene): { inner: number; outer: number } | undefined {
  if (!scene.shore?.zones) return undefined
  if (!scene.metresPerUnit) throw new Error(`Szene with Uferzonen needs a scale: ${scene.alt}`)
  const line = (metres: number) => scene.shore!.y - metres / scene.metresPerUnit!
  return { inner: line(INNER_UFERZONE_M), outer: line(OUTER_UFERZONE_M) }
}

/** Ships drawn about 20 units long. */
export const LARGE: ReadonlySet<BoatKind> = new Set(['kursschiff', 'gueterschiff', 'schleppverband'])

/** German labels for the kinds of boats. */
export const kindLabel: Record<BoatKind, string> = {
  motor: 'Motorboot',
  sail: 'Segelschiff',
  row: 'Ruderboot',
  kursschiff: 'Kursschiff',
  gueterschiff: 'Güterschiff',
  fischer: 'Berufsfischer',
  segelbrett: 'Segelbrett',
  schleppverband: 'Schleppverband',
  strandboot: 'Strandboot',
  wasserski: 'Schleppendes Boot',
}
