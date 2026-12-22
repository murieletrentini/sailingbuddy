import { Button } from '../components/Button'
import { Feedback } from '../components/Feedback'
import type { Question } from '../content/course'
import { sourceLabel } from '../content/source'
import { SceneView } from '../scene/SceneView'
import styles from './QuestionScreen.module.css'

export interface Answered {
  questionId: string
  chosen: number
  correct: boolean
}

interface QuestionScreenProps {
  heading: string
  question: Question
  /** The question's 1-based position in the lesson, and the lesson's question count. */
  number: number
  total: number
  /** Questions answered right so far, for the progress bar. */
  done: number
  answered: Answered | null
  /** Feedback text after a wrong answer. */
  tryAgainText?: string
  onChoose(index: number): void
  onContinue(): void
  onClose(): void
}

/** One Frage per screen, with feedback before moving on. */
export function QuestionScreen({ heading, question, number, total, done, answered, tryAgainText, onChoose, onContinue, onClose }: QuestionScreenProps) {
  const source = sourceLabel(question.factIds)
  return (
    <main className={styles.page}>
      <div className={styles.top}>
        <button type="button" className={styles.close} aria-label="Zur Seekarte" onClick={onClose}>
          ×
        </button>
        <div className={styles.bar} role="progressbar" aria-label="Fortschritt" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
          <div className={styles.fill} style={{ width: `${(done / total) * 100}%` }} />
        </div>
      </div>
      <p className={styles.meta}>
        {heading} · Frage {number} von {total}
      </p>
      {question.scene && <SceneView scene={question.scene} still />}
      <h1 className={styles.question}>{question.text}</h1>
      <div className={styles.answers}>
        {question.answers.map((text, i) => (
          <button
            key={i}
            type="button"
            className={styles.answer}
            data-chosen={answered?.chosen === i || undefined}
            data-result={answered?.chosen === i ? (answered.correct ? 'correct' : 'tryAgain') : undefined}
            disabled={answered !== null}
            onClick={() => onChoose(i)}
          >
            {text}
          </button>
        ))}
      </div>
      {answered && (
        <div className={styles.after}>
          {answered.correct ? (
            <Feedback variant="correct">Richtig</Feedback>
          ) : (
            <Feedback variant="tryAgain">{tryAgainText ?? 'Nochmals versuchen: Die Frage kommt am Ende nochmals.'}</Feedback>
          )}
          {source && <p className={styles.source}>Quelle im Buch: {source}</p>}
          <Button onClick={onContinue}>Weiter</Button>
        </div>
      )}
    </main>
  )
}
