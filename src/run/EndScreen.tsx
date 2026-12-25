import { Button } from '../components/Button'
import styles from './QuestionScreen.module.css'

interface EndScreenProps {
  title: string
  /** Punkte of the first attempts, out of the most possible. */
  points: { points: number; of: number }
  note?: string
  onContinue(): void
}

/** The end of a run, with its Punkte. They are for information only and never touch the progress. */
export function EndScreen({ title, points, note, onContinue }: EndScreenProps) {
  return (
    <main className={styles.page}>
      <div className={styles.interlude} role="status">
        <h1 className={styles.question}>{title}</h1>
        {points.of > 0 && (
          <p className={styles.stepText}>
            {points.points} von {points.of} Punkten beim ersten Versuch
          </p>
        )}
        {note && <p className={styles.meta}>{note}</p>}
        <Button onClick={onContinue}>Weiter</Button>
      </div>
    </main>
  )
}
