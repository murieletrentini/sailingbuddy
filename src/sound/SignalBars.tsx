import { useEffect } from 'react'
import { Button } from '../components/Button'
import { signalPlayer, type SignalPlayer } from './player'
import { schedule, type SoundSignal } from './signal'
import styles from './SignalBars.module.css'

interface SignalBarsProps {
  signal: SoundSignal
  player?: SignalPlayer | null
}

/** A Schallzeichen as bars, long and short, with a button to hear it. */
export function SignalBars({ signal, player = signalPlayer }: SignalBarsProps) {
  useEffect(() => () => player?.stop(), [player])
  const tones = schedule(signal)
  const last = tones[tones.length - 1]
  const total = last.start + last.duration

  return (
    <div className={styles.signal}>
      <svg className={styles.bars} viewBox="0 0 100 8" role="img" aria-label={`Schallzeichen: ${signal.name}`}>
        {tones.map(({ start, duration }) => (
          <rect key={start} x={(start / total) * 100} y="0" width={(duration / total) * 100} height="8" rx="2" />
        ))}
      </svg>
      <p className={styles.name}>{signal.name}</p>
      {player && (
        <Button variant="secondary" onClick={() => player.play(signal)}>
          Ton abspielen
        </Button>
      )}
    </div>
  )
}
