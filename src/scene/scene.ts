/** Szene: an animated situation that shows a rule in action, described as data (GLOSSARY). */

export type BoatKind = 'motor' | 'sail' | 'row' | 'kursschiff' | 'gueterschiff' | 'fischer' | 'segelbrett' | 'schleppverband'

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
}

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
}
