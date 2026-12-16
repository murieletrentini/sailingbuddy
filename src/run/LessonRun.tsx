import { useState } from 'react'
import type { Lesson } from '../content/course'
import { answer, currentQuestion, isDone, type QuestionRun } from '../progress/run'
import { QuestionScreen, type Answered } from './QuestionScreen'

interface LessonRunProps {
  lesson: Lesson
  heading: string
  /** Where to start: a saved run to resume, or a fresh one. */
  initial: QuestionRun
  /** Called after every answer, with the updated run. */
  onSave(run: QuestionRun): void
  /** Called on Weiter after the last question is right. */
  onDone(run: QuestionRun): void
  onClose(): void
}

/** Runs one Lektion's questions; wrong ones come again at the end. */
export function LessonRun({ lesson, heading, initial, onSave, onDone, onClose }: LessonRunProps) {
  const [run, setRun] = useState(initial)
  const [answered, setAnswered] = useState<Answered | null>(null)

  const questionId = answered?.questionId ?? currentQuestion(run)
  const question = lesson.questions.find((q) => q.id === questionId)
  if (!question) return null

  function choose(index: number) {
    if (answered || !question) return
    const correct = index === question.correct
    const next = answer(run, correct)
    setRun(next)
    setAnswered({ questionId: question.id, chosen: index, correct })
    onSave(next)
  }

  function proceed() {
    setAnswered(null)
    if (isDone(run)) onDone(run)
  }

  return (
    <QuestionScreen
      heading={heading}
      question={question}
      number={lesson.questions.indexOf(question) + 1}
      total={lesson.questions.length}
      done={run.answered}
      answered={answered}
      onChoose={choose}
      onContinue={proceed}
      onClose={onClose}
    />
  )
}

