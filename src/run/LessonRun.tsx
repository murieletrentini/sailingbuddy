import { useState } from 'react'
import type { Lesson, Question, Step } from '../content/course'
import { judge, type Judgement } from '../progress/judge'
import { answer, currentQuestion, currentStep, isDone, isFirstAttempt, nextStep, positionOf, runPoints, stepFor, type QuestionRun } from '../progress/run'
import { EndScreen } from './EndScreen'
import { QuestionScreen } from './QuestionScreen'
import { StepScreen } from './StepScreen'

interface LessonRunProps {
  lesson: Lesson
  heading: string
  /** Where to start: a saved run to resume, or a fresh one. */
  initial: QuestionRun
  /** A Wiederholung: after a mistake, the Schritt that teaches the misjudged Fakt comes first. */
  review?: boolean
  /** Offers more after the end screen, e.g. another Tagesportion. */
  onMore?(): void
  /** Called with every answer, before onSave. */
  onAnswered(question: Question, judgement: Judgement, firstAttempt: boolean): void
  /** Called after every Schritt and every answer, with the updated run. */
  onSave(run: QuestionRun): void
  /** The title of the end screen, and a line below the Punkte. */
  endTitle: string
  endNote?: string
  /** Called once when the last Frage is through, before the end screen: record the result here. */
  onFinished(run: QuestionRun): void
  /** Called on Weiter from the end screen. */
  onDone(): void
  onClose(): void
}

/** Runs one Lektion: its Schritte, then its Fragen; those not fully right come again at the end. */
export function LessonRun({ lesson, heading, initial, review = false, endTitle, endNote, onMore, onAnswered, onSave, onFinished, onDone, onClose }: LessonRunProps) {
  const [run, setRun] = useState(initial)
  const [checked, setChecked] = useState<{ questionId: string; judgement: Judgement } | null>(null)
  /** Counts the Fragen shown, so each one starts with empty ticks. */
  const [attempt, setAttempt] = useState(0)
  const [finished, setFinished] = useState(false)
  const [recap, setRecap] = useState<Step | null>(null)

  function finish() {
    onFinished(run)
    setFinished(true)
  }

  if (recap) {
    return (
      <StepScreen
        heading={heading}
        step={recap}
        position="Nochmals nachlesen"
        onContinue={() => {
          setRecap(null)
          if (isDone(run)) finish()
        }}
        onClose={onClose}
      />
    )
  }

  if (isDone(run) && !checked) {
    return (
      <EndScreen
        title={endTitle}
        points={runPoints(run, lesson)}
        note={endNote}
        onMore={onMore}
        onContinue={() => {
          // A run saved after its last answer opens here without having been recorded.
          if (!finished) onFinished(run)
          onDone()
        }}
      />
    )
  }

  const step = checked ? undefined : currentStep(run, lesson)
  if (step) {
    return (
      <StepScreen
        key={step.id}
        heading={heading}
        step={step}
        position={positionOf(run, lesson)}
        onContinue={() => {
          const next = nextStep(run)
          setRun(next)
          onSave(next)
        }}
        onClose={onClose}
      />
    )
  }

  const questionId = checked?.questionId ?? currentQuestion(run)
  const question = lesson.questions.find((q) => q.id === questionId)
  if (!question) return null
  const recapStep = review && checked ? stepFor(lesson, checked.judgement.misjudged) : undefined

  function check(ticked: number[]) {
    if (checked || !question) return
    const judgement = judge(question, ticked)
    onAnswered(question, judgement, isFirstAttempt(run))
    const next = answer(run, judgement)
    setRun(next)
    setChecked({ questionId: question.id, judgement })
    onSave(next)
  }

  function proceed() {
    setChecked(null)
    setAttempt(attempt + 1)
    if (recapStep) setRecap(recapStep)
    else if (isDone(run)) finish()
  }

  return (
    <QuestionScreen
      key={attempt}
      heading={heading}
      question={question}
      number={lesson.questions.indexOf(question) + 1}
      total={lesson.questions.length}
      done={run.answered}
      judgement={checked?.judgement ?? null}
      tryAgainText={recapStep ? 'Nochmals versuchen: Zuerst kurz nachlesen, dann kommt die Frage nochmals.' : undefined}
      onCheck={check}
      onContinue={proceed}
      onClose={onClose}
    />
  )
}
