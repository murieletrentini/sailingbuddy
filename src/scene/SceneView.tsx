import { useEffect, useState } from 'react'
import type { BoatKind, Point, Scene, SceneBoat } from './scene'
import styles from './SceneView.module.css'

const DURATION = 4

/** German labels for the kinds of boats. */
const kindLabel: Record<BoatKind, string> = {
  motor: 'Motorboot',
  sail: 'Segelschiff',
  row: 'Ruderboot',
  kursschiff: 'Kursschiff',
  gueterschiff: 'Güterschiff',
  fischer: 'Berufsfischer',
  segelbrett: 'Segelbrett',
  schleppverband: 'Schleppverband',
}

function useReducedMotion(): boolean {
  const query = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
  const [reduced, setReduced] = useState(query?.matches ?? false)
  useEffect(() => {
    if (!query) return
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [query])
  return reduced
}

const path = (b: SceneBoat) => [b.from, ...(b.via ? [b.via] : []), b.to]
const angle = (a: Point, b: Point) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI

/** Boat glyph pointing along +x, centred on 0,0. Functional shapes drawn in code (CLAUDE.md graphics rule). */
function Glyph({ boat }: { boat: SceneBoat }) {
  const side = boat.sail === 'steuerbord' ? 1 : -1 // +y is to Steuerbord when pointing along +x
  switch (boat.kind) {
    case 'sail':
      return (
        <>
          <path className={styles.hull} d="M-5,-2 L3,-2 L6,0 L3,2 L-5,2 Z" />
          <path className={styles.sail} d={`M1,0 L-5,${side * 5} L-5,0 Z`} />
        </>
      )
    case 'segelbrett':
      return (
        <>
          <path className={styles.hull} d="M-4,-1 L3,-1 L4,0 L3,1 L-4,1 Z" />
          <path className={styles.sail} d={`M0,0 L-3,${side * 3.5} L-3,0 Z`} />
        </>
      )
    case 'row':
      return (
        <>
          <path className={styles.hull} d="M-4,-1.2 L3,-1.2 L5,0 L3,1.2 L-4,1.2 Z" />
          <path className={styles.detail} d="M-1,-1.2 L-2,-4 M-1,1.2 L-2,4" />
        </>
      )
    case 'kursschiff':
    case 'gueterschiff':
      return (
        <>
          <path className={styles.hull} d="M-10,-3 L6,-3 L10,0 L6,3 L-10,3 Z" />
          <path className={styles.detail} d={boat.kind === 'kursschiff' ? 'M-6,-1.5 L3,-1.5 L3,1.5 L-6,1.5 Z' : 'M-8,-1.5 L-2,-1.5 M-8,1.5 L-2,1.5'} />
        </>
      )
    case 'schleppverband':
      return (
        <>
          <path className={styles.hull} d="M-1,-2 L4,-2 L6,0 L4,2 L-1,2 Z" />
          <path className={styles.detail} d="M-1,0 L-6,0" />
          <path className={styles.hull} d="M-14,-2 L-6,-2 L-6,2 L-14,2 Z" />
        </>
      )
    case 'fischer':
    case 'motor':
      return (
        <>
          <path className={styles.hull} d="M-5,-2.2 L3,-2.2 L6,0 L3,2.2 L-5,2.2 Z" />
          <path className={styles.detail} d="M-3,-1 L0,-1 L0,1 L-3,1 Z" />
        </>
      )
  }
}

function Boat({ boat, givesWay, still }: { boat: SceneBoat; givesWay: boolean; still: boolean }) {
  const points = path(boat)
  const d = `M${points.map((p) => `${p.x},${p.y}`).join(' L')}`
  const label = boat.label ?? kindLabel[boat.kind]
  const cls = givesWay ? styles.givesWay : undefined
  const end = points[points.length - 1]
  const start = points[0]
  // Above the boat, unless the boat runs along the top edge.
  const labelOffset = Math.min(...points.map((p) => p.y)) < 14 && Math.max(...points.map((p) => p.y)) < 80 ? 9 : -6

  if (still) {
    // Reduced motion or a Frage: a faded boat where it came from, the track, and the boat where it is now.
    const before = points[points.length - 2]
    return (
      <g className={cls}>
        <path className={styles.track} d={d} />
        <g className={styles.ghost} transform={`translate(${start.x},${start.y}) rotate(${angle(start, points[1])})`}>
          <Glyph boat={boat} />
        </g>
        <g transform={`translate(${end.x},${end.y}) rotate(${angle(before, end)})`}>
          <Glyph boat={boat} />
        </g>
        <text className={styles.label} x={Math.min(88, Math.max(12, end.x))} y={end.y + labelOffset}>
          {label}
        </text>
      </g>
    )
  }

  return (
    <g className={cls}>
      <path className={styles.track} d={d} />
      <g>
        <Glyph boat={boat} />
        <animateMotion dur={`${DURATION}s`} repeatCount="indefinite" rotate="auto" path={d} />
      </g>
      <g>
        <text className={styles.label} y={labelOffset}>
          {label}
        </text>
        <animateMotion dur={`${DURATION}s`} repeatCount="indefinite" path={d} />
      </g>
    </g>
  )
}

function Wind({ towards }: { towards: number }) {
  // An arrow in the top right corner, pointing where the wind blows (0 = north, clockwise).
  return (
    <g transform="translate(88,14)">
      <g transform={`rotate(${towards})`}>
        <path className={styles.wind} d="M0,6 L0,-4" />
        <path className={styles.wind} d="M-2.5,-2 L0,-6 L2.5,-2 Z" />
      </g>
      <text className={styles.windLabel} y={11}>
        Wind
      </text>
    </g>
  )
}

interface SceneViewProps {
  scene: Scene
  /** A still picture, e.g. in a Frage. */
  still?: boolean
}

/** Shows a Szene; the boat that must give way is drawn in the Sail colour. */
export function SceneView({ scene, still = false }: SceneViewProps) {
  const reduced = useReducedMotion()
  const isStill = still || reduced
  return (
    <figure style={{ margin: 0 }}>
      <svg className={styles.scene} viewBox="0 0 100 100" role="img" aria-label={scene.alt}>
        {scene.windTowards !== undefined && <Wind towards={scene.windTowards} />}
        {scene.boats.map((b) => (
          <Boat key={b.id} boat={b} givesWay={!still && b.id === scene.givesWay} still={isStill} />
        ))}
      </svg>
      {!still && scene.givesWay && <figcaption className={styles.legend}>Orange: dieses Boot weicht aus.</figcaption>}
    </figure>
  )
}
