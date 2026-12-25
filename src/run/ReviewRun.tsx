import { useState } from 'react'
import type { Day } from '../clock/appClock'
import type { Course, Question } from '../content/course'
import type { Judgement } from '../progress/judge'
import type { Progress } from '../progress/progress'
import { pickQuestions, reviewLesson, startPortion } from '../progress/review'
import type { ReviewRun as Portion } from '../progress/run'
import { LessonRun } from './LessonRun'

interface ReviewRunProps {
  course: Course
  /** The Tagesportion to start with, fresh or resumed. */
  initial: Portion
  /** The progress as it is now, including the answers of this run. */
  progress(): Progress
  today(): Day
  /** Called with every answer; only a first attempt may move Fakten up. */
  onAnswered(question: Question, judgement: Judgement, mayMoveUp: boolean): void
  /** Saves where the portion stands, or null once it is through. */
  onSave(portion: Portion | null): void
  onClose(): void
}

/** Runs one Tagesportion, then offers the next one while Fakten are still fällig. */
export function ReviewRun({ course, initial, progress, today, onAnswered, onSave, onClose }: ReviewRunProps) {
  const [portion, setPortion] = useState(initial)
  const [portionNumber, setPortionNumber] = useState(1)
  const [remaining, setRemaining] = useState(0)

  function more() {
    const next = startPortion(course, progress(), today())
    if (!next) return onClose()
    onSave(next)
    setPortion(next)
    setPortionNumber(portionNumber + 1)
  }

  return (
    <LessonRun
      key={portionNumber}
      lesson={reviewLesson(course, progress(), portion)}
      heading="Wiederholung"
      initial={portion.current}
      review
      endTitle="Wiederholung geschafft"
      endNote={
        remaining === 0 ? 'Für heute ist nichts mehr zu wiederholen.' : remaining === 1 ? 'Heute ist noch 1 Frage fällig.' : `Heute sind noch ${remaining} Fragen fällig.`
      }
      onMore={remaining > 0 ? more : undefined}
      onAnswered={onAnswered}
      onSave={(current) => onSave({ ...portion, current })}
      onFinished={() => {
        onSave(null)
        setRemaining(countRemaining(course, progress(), today()))
      }}
      onDone={onClose}
      onClose={onClose}
    />
  )
}

/** How many Fragen are still due after a portion, over all further portions. */
function countRemaining(course: Course, progress: Progress, today: Day) {
  return pickQuestions(course, progress, today, Infinity).length
}
