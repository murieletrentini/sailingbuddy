import { useId, useState } from 'react'
import { Button } from '../components/Button'
import { Feedback } from '../components/Feedback'
import { questionFactIds, type Answer, type Question } from '../content/course'
import { sourceLabel } from '../content/source'
import type { Judgement } from '../progress/judge'
import { SceneView } from '../scene/SceneView'
import { SignalBars } from '../sound/SignalBars'
import styles from './QuestionScreen.module.css'

interface QuestionScreenProps {
  heading: string
  question: Question
  /** The question's 1-based position in the lesson, and the lesson's question count. */
  number: number
  total: number
  /** Questions answered right so far, for the progress bar. */
  done: number
  /** The result once checked; until then the ticks can be changed. */
  judgement: Judgement | null
  /** Feedback text when the Frage was not fully right. */
  tryAgainText?: string
  onCheck(ticked: number[]): void
  onContinue(): void
  onClose(): void
}

/** What the feedback says about one answer: whether it is true, and how the learner judged it. */
function verdict(answer: Answer, ticked: boolean, blank: boolean): { text: string; result?: 'correct' | 'tryAgain' } {
  const truth = answer.right ? 'Richtig' : 'Falsch'
  // Leaving everything empty is no judgement, so a wrong answer earns no praise.
  if (blank && !answer.right) return { text: truth }
  if (answer.right === ticked) return { text: `${truth} – gut erkannt`, result: 'correct' }
  return { text: `${truth} – ${answer.right ? 'hast du übersehen' : 'gehört nicht angekreuzt'}`, result: 'tryAgain' }
}

/** One Frage per screen: tick, check, then feedback per answer before moving on. */
export function QuestionScreen({ heading, question, number, total, done, judgement, tryAgainText, onCheck, onContinue, onClose }: QuestionScreenProps) {
  const id = useId()
  const [ticked, setTicked] = useState<number[]>([])
  const source = sourceLabel(questionFactIds(question))
  const toggle = (index: number) => setTicked((t) => (t.includes(index) ? t.filter((i) => i !== index) : [...t, index]))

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
      {question.sound && <SignalBars key={`${question.id}-sound`} signal={question.sound} />}
      <h1 id={`${id}-question`} className={styles.question}>
        {question.text}
      </h1>
      <p id={`${id}-hint`} className={styles.meta}>
        Mehrere Antworten können richtig sein.
      </p>
      <div role="group" aria-labelledby={`${id}-question`} aria-describedby={`${id}-hint`}>
        <ul className={styles.answers}>
          {question.answers.map((answer, i) => {
            const checked = ticked.includes(i)
            const said = judgement ? verdict(answer, checked, judgement.blank) : undefined
            return (
              <li key={i} className={styles.answer} data-result={said?.result}>
                <label className={styles.choice}>
                  <input
                    type="checkbox"
                    className={styles.tick}
                    checked={checked}
                    disabled={judgement !== null}
                    aria-describedby={said ? `${id}-verdict-${i}` : undefined}
                    onChange={() => toggle(i)}
                  />
                  <span>{answer.text}</span>
                </label>
                {said && (
                  <p id={`${id}-verdict-${i}`} className={styles.verdict}>
                    {said.text}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      </div>
      <div className={styles.after}>
        {judgement &&
          (judgement.full ? (
            <Feedback variant="correct">Richtig</Feedback>
          ) : (
            <Feedback variant="tryAgain">{tryAgainText ?? 'Nochmals versuchen: Die Frage kommt am Ende nochmals.'}</Feedback>
          ))}
        {judgement && source && <p className={styles.source}>Quelle im Buch: {source}</p>}
        {/* One button for both, so keyboard focus stays on it after checking. */}
        <Button onClick={judgement ? onContinue : () => onCheck(ticked)}>{judgement ? 'Weiter' : 'Antwort prüfen'}</Button>
      </div>
    </main>
  )
}
