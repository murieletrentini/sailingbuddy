/** Chart coordinates: x 0–100 across, y 0–140 down (portrait stretch). */
export const CHART_WIDTH = 100
export const CHART_HEIGHT = 140

export interface Point {
  x: number
  y: number
}

/** Where the Route enters (bottom) and leaves (top) a chapter's stretch. */
export const ROUTE_ENTRY: Point = { x: 50, y: CHART_HEIGHT }
export const ROUTE_EXIT: Point = { x: 50, y: 0 }

const TOP = 18
const BOTTOM = 122

/** Up to this many Bojen fit in a zig-zag of two columns; more of them would overlap on a phone. */
const ZIGZAG_MAX = 7
const COLUMNS = [20, 50, 80]
/** How far the Route climbs from one Boje to the next within a row. */
const ROW_CLIMB = 2

/** Buoy positions for a chapter of n lessons, from the bottom up: a zig-zag, or rows of three sailed back and forth. */
export function buoyPositions(n: number): Point[] {
  if (n <= ZIGZAG_MAX) {
    return Array.from({ length: n }, (_, i) => ({
      x: i % 2 === 0 ? 30 + (i % 3) * 4 : 70 - (i % 3) * 4,
      y: n === 1 ? (TOP + BOTTOM) / 2 : BOTTOM - ((BOTTOM - TOP) * i) / (n - 1),
    }))
  }
  const columns = COLUMNS.length
  const rowStep = (BOTTOM - TOP - ROW_CLIMB * (columns - 1)) / (Math.ceil(n / columns) - 1)
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / columns)
    const inRow = i % columns
    return { x: COLUMNS[row % 2 === 0 ? inRow : columns - 1 - inRow], y: BOTTOM - row * rowStep - inRow * ROW_CLIMB }
  })
}

/** A smooth path through the points (midpoint quadratic curves). */
export function routePath(points: Point[]): string {
  const [first, ...rest] = points
  let d = `M ${first.x} ${first.y}`
  let prev = first
  for (const p of rest) {
    const mid = { x: (prev.x + p.x) / 2, y: (prev.y + p.y) / 2 }
    d += ` Q ${prev.x} ${prev.y} ${mid.x} ${mid.y}`
    prev = p
  }
  return `${d} T ${prev.x} ${prev.y}`
}

/** CSS position of a chart point inside the chart box. */
export function toPercent(p: Point) {
  return { left: `${(p.x / CHART_WIDTH) * 100}%`, top: `${(p.y / CHART_HEIGHT) * 100}%` }
}
