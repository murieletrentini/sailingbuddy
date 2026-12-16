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

/** Buoy positions for a chapter of n lessons, from the bottom up, zig-zagging. */
export function buoyPositions(n: number): Point[] {
  const top = 18
  const bottom = 122
  return Array.from({ length: n }, (_, i) => ({
    x: i % 2 === 0 ? 30 + (i % 3) * 4 : 70 - (i % 3) * 4,
    y: n === 1 ? (top + bottom) / 2 : bottom - ((bottom - top) * i) / (n - 1),
  }))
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
