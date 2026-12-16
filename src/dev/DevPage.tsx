import { useState } from 'react'
import type { AppClock } from '../clock/appClock'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import styles from './DevPage.module.css'

interface DevPageProps {
  clock: AppClock
  onJump(days: number): void
  onResetTime(): void
  onResetProgress(): void
}

const swissDate = (day: string) => day.split('-').reverse().join('.')

/** Hidden developer page (#/dev): time jump and progress reset for testing. */
export function DevPage({ clock, onJump, onResetTime, onResetProgress }: DevPageProps) {
  const [confirming, setConfirming] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const offset = clock.offsetDays()

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Entwickler</h1>
      <Card className={styles.card}>
        <h2 className={styles.heading}>Zeit</h2>
        <p className={styles.text} data-testid="app-date">
          Datum in der App: {swissDate(clock.today())} (Zeitsprung: {offset === 1 ? '1 Tag' : `${offset} Tage`})
        </p>
        <div className={styles.row}>
          <Button onClick={() => onJump(1)}>+1 Tag</Button>
          <Button onClick={() => onJump(3)}>+3 Tage</Button>
          <Button onClick={() => onJump(7)}>+7 Tage</Button>
          <Button variant="secondary" onClick={onResetTime}>
            Zeit zurücksetzen
          </Button>
        </div>
      </Card>
      <Card className={styles.card}>
        <h2 className={styles.heading}>Fortschritt</h2>
        {confirming ? (
          <div className={styles.row}>
            <p className={styles.text}>Wirklich den ganzen Fortschritt auf diesem Gerät löschen?</p>
            <Button
              onClick={() => {
                onResetProgress()
                setConfirming(false)
                setMessage('Fortschritt gelöscht')
              }}
            >
              Ja, löschen
            </Button>
            <Button variant="secondary" onClick={() => setConfirming(false)}>
              Abbrechen
            </Button>
          </div>
        ) : (
          <Button variant="secondary" onClick={() => setConfirming(true)}>
            Fortschritt löschen
          </Button>
        )}
        <p role="status" className={styles.text}>
          {message}
        </p>
      </Card>
      <a className={styles.link} href="#/">
        Zur Seekarte
      </a>
    </main>
  )
}
