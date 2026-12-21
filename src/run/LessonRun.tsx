import { useState } from 'react'
import type { Lesson, Step } from '../content/course'
import { answer, currentQuestion, currentStep, isDone, nextStep, stepFor, type QuestionRun } from '../progress/run'
import { QuestionScreen, type Answered } from './QuestionScreen'
import { StepScreen } from './StepScreen'

interface LessonRunProps {
  lesson: Lesson
  heading: string
  /** Where to start: a saved run to resume, or a fresh one. */
  initial: QuestionRun
  /** A Wiederholung: after a wrong answer, the Schritt that teaches its Fakt comes first. */
  review?: boolean
  /** Called after every answer, with the updated run. */
  onSave(run: QuestionRun): void
  /** Called on Weiter after the last question is right. */
  onDone(run: QuestionRun): void
  onClose(): void
}

/** Runs one Lektion: its Schritte, then its Fragen; wrong ones come again at the end. */
export function LessonRun({ lesson, heading, initial, review = false, onSave, onDone, onClose }: LessonRunProps) {
  const [run, setRun] = useState(initial)
  const [answered, setAnswered] = useState<Answered | null>(null)
  const [recap, setRecap] = useState<Step | null>(null)

  if (recap) {
    return (
      <StepScreen
        heading={heading}
        step={recap}
        position="Nochmals nachlesen"
        onContinue={() => {
          setRecap(null)
          if (isDone(run)) onDone(run)
        }}
        onClose={onClose}
      />
    )
  }

  const step = answered ? undefined : currentStep(run, lesson)
  if (step) {
    const steps = lesson.steps ?? []
    return (
      <StepScreen
        key={step.id}
        heading={heading}
        step={step}
        position={`Schritt ${steps.indexOf(step) + 1} von ${steps.length}`}
        onContinue={() => setRun(nextStep(run))}
        onClose={onClose}
      />
    )
  }

  const questionId = answered?.questionId ?? currentQuestion(run)
  const question = lesson.questions.find((q) => q.id === questionId)
  if (!question) return null
  const recapStep = review ? stepFor(lesson, question.id) : undefined

  function choose(index: number) {
    if (answered || !question) return
    const correct = index === question.correct
    const next = answer(run, correct)
    setRun(next)
    setAnswered({ questionId: question.id, chosen: index, correct })
    onSave(next)
  }

  function proceed() {
    const wrong = answered && !answered.correct
    setAnswered(null)
    if (wrong && recapStep) setRecap(recapStep)
    else if (isDone(run)) onDone(run)
  }

  return (
    <QuestionScreen
      heading={heading}
      question={question}
      number={lesson.questions.indexOf(question) + 1}
      total={lesson.questions.length}
      done={run.answered}
      answered={answered}
      tryAgainText={recapStep ? 'Nochmals versuchen: Zuerst kurz nachlesen, dann kommt die Frage nochmals.' : undefined}
      onChoose={choose}
      onContinue={proceed}
      onClose={onClose}
    />
  )
}
