import { uferzoneLines, type FlagKind, type Point, type Scene, type SceneMark, type SignKind } from './scene'
import styles from './SceneView.module.css'

/** Land along the bottom, with the inner and outer Uferzone if the Szene shows them. */
export function Shore({ scene }: { scene: Scene }) {
  if (!scene.shore) return null
  const { y } = scene.shore
  const zones = uferzoneLines(scene)
  return (
    <g>
      {zones && (
        <>
          <rect className={styles.outerZone} x="0" y={zones.outer} width="100" height={zones.inner - zones.outer} />
          <rect className={styles.innerZone} x="0" y={zones.inner} width="100" height={y - zones.inner} />
          {([
            [zones.outer, 'Äussere Uferzone', '300 m'],
            [zones.inner, 'Innere Uferzone', '150 m'],
          ] as const).map(([line, name, distance]) => (
            <g key={name}>
              <path className={styles.zoneLine} d={`M0,${line} L100,${line}`} />
              <text className={styles.zoneLabel} x="2" y={line + 4.5}>
                {name}
              </text>
              <text className={styles.zoneLabel} x="98" y={line + 4.5} textAnchor="end">
                {distance}
              </text>
            </g>
          ))}
        </>
      )}
      <rect className={styles.land} x="-1" y={y} width="102" height={101 - y} />
      <text className={styles.zoneLabel} x="2" y={y + 5}>
        Ufer
      </text>
    </g>
  )
}

/** A flag on its pole, standing on `at`; a swung flag swings to both sides. */
export function Flag({ flag, at, swung }: { flag: FlagKind; at: Point; swung: boolean }) {
  return (
    <g transform={`translate(${at.x},${at.y})`}>
      <g>
        <path className={styles.pole} d="M0,0 L0,-10" />
        {flag === 'taucher' && (
          <>
            {/* The half at the pole is white, the swallow-tailed other half blue. */}
            <path className={styles.signalWhite} d="M0,-10 L4,-10 L4,-5 L0,-5 Z" />
            <path className={styles.signalBlue} d="M4,-10 L8,-10 L6.2,-7.5 L8,-5 L4,-5 Z" />
          </>
        )}
        {flag === 'wellenschlag' && (
          <>
            <path className={styles.signalRed} d="M0,-10 L7,-10 L7,-7.5 L0,-7.5 Z" />
            <path className={styles.signalWhite} d="M0,-7.5 L7,-7.5 L7,-5 L0,-5 Z" />
          </>
        )}
        {flag === 'rot' && <path className={styles.signalRed} d="M0,-10 L7,-10 L7,-5 L0,-5 Z" />}
        {swung && <animateTransform attributeName="transform" type="rotate" values="-40;40;-40" dur="1.6s" repeatCount="indefinite" />}
      </g>
    </g>
  )
}

/** Simplified Schifffahrtszeichen, about 10 units wide, standing on `at`. */
function Sign({ sign, at, plate }: { sign: SignKind; at: Point; plate?: string }) {
  const lines = plate?.split(' ') ?? []
  return (
    <g transform={`translate(${at.x},${at.y})`}>
      <path className={styles.pole} d="M0,0 L0,-6" />
      <g transform={`translate(0,${lines.length ? -13 : -10})`}>
        {sign === 'A.9' ? (
          <>
            <rect className={styles.signalRed} x="-5" y="-5" width="10" height="10" />
            <rect className={styles.signalWhite} x="-3.8" y="-3.8" width="7.6" height="7.6" />
            {/* A bollard on its quay, crossed out */}
            <path className={styles.signBlack} d="M-1.7,-2.6 h3.4 v1.3 h-0.9 v2.4 h-1.6 v-2.4 h-0.9 Z M-3,1.4 h6 v0.8 h-6 Z" />
            <path className={styles.signBar} d="M-3.8,-3.8 L3.8,3.8" />
          </>
        ) : (
          <>
            <rect className={styles.signalBlue} x="-5" y="-5" width="10" height="10" />
            {sign === 'E.5' ? (
              // A person leaning back on a rope, on skis
              <path className={styles.signWhiteLine} d="M1,-2.6 h0.1 M0.8,-1.4 L-0.4,1 L1,2.6 M0.6,-1 L-3.8,-1.8 M-1.6,2.4 L2.8,3.4" />
            ) : (
              // A kite above, lines to a person on a board
              <path className={styles.signWhiteLine} d="M-3.8,-1.6 C-3.4,-4 -0.6,-4.4 0.4,-3.2 M-3.8,-1.6 L1.8,0.8 M0.4,-3.2 L1.8,0.8 M2,0 h0.1 M1.9,0.9 L1.4,2.8 M0,3.2 L3.4,2.8" />
            )}
          </>
        )}
      </g>
      {lines.length > 0 && (
        <g transform="translate(0,-7.5)">
          <rect className={styles.signalWhite} x="-9" y="0" width="18" height={lines.length * 2.8 + 0.8} />
          {lines.map((line, i) => (
            <text key={line} className={styles.plateText} y={2.6 + i * 2.8}>
              {line}
            </text>
          ))}
        </g>
      )}
    </g>
  )
}

function Mark({ mark }: { mark: SceneMark }) {
  switch (mark.kind) {
    case 'plants':
      return (
        <g transform={`translate(${mark.at.x},${mark.at.y})`}>
          <path className={styles.plants} d="M-9,3 L-9.5,-3 M-6,3 L-5.5,-4 M-3,3 L-3.5,-3 M0,3 L0.5,-4 M3,3 L2.5,-3 M6,3 L6.5,-4 M9,3 L8.5,-3" />
          {mark.label && (
            <text className={styles.label} y="-6">
              {mark.label}
            </text>
          )}
        </g>
      )
    case 'harbour':
      return (
        <g transform={`translate(${mark.at.x},${mark.at.y})`}>
          <path className={styles.land} d="M-22,16 L-22,0 L-9,0 L-9,3 L-19,3 L-19,16 Z M22,16 L22,0 L9,0 L9,3 L19,3 L19,16 Z" />
          <text className={styles.label} y="14">
            Hafen
          </text>
        </g>
      )
    case 'landing':
      return (
        <g transform={`translate(${mark.at.x},${mark.at.y})`}>
          <rect className={styles.land} x="-3" y="0" width="6" height="16" />
          {mark.label && (
            <text className={styles.zoneLabel} x="5" y="10">
              {mark.label}
            </text>
          )}
        </g>
      )
    case 'flag':
      return (
        <>
          <Flag flag={mark.flag} at={mark.at} swung={false} />
          {mark.label && (
            <text className={styles.label} x={mark.at.x} y={mark.at.y - 12}>
              {mark.label}
            </text>
          )}
        </>
      )
    case 'sign':
      return <Sign sign={mark.sign} at={mark.at} plate={mark.plate} />
    case 'buoy':
      return <circle className={styles.signalYellow} cx={mark.at.x} cy={mark.at.y} r="1.6" />
    case 'distance': {
      const { from, to } = mark
      return (
        <g>
          <path className={styles.distance} d={`M${from.x},${from.y} L${to.x},${to.y}`} />
          {[from, to].map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="0.8" className={styles.distanceEnd} />
          ))}
          <text className={styles.label} x={(from.x + to.x) / 2 + (from.x === to.x ? 5 : 0)} y={(from.y + to.y) / 2 - (from.x === to.x ? 0 : 2)}>
            {mark.metres} m
          </text>
        </g>
      )
    }
  }
}

export function Marks({ marks }: { marks: SceneMark[] }) {
  return marks.map((mark, i) => <Mark key={i} mark={mark} />)
}
