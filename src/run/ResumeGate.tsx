import { useState, type ReactNode } from 'react'
import type { Lesson } from '../content/course'
import { isHalfFinished, positionOf, startRun, type QuestionRun } from '../progress/run'
import { ResumeDialog } from './ResumeDialog'

interface ResumeGateProps {
  lesson: Lesson
  /** The saved run of this Lektion, if there is one to resume. */
  saved: QuestionRun | null
  /** Shown behind the popup. */
  backdrop: ReactNode
  /** Called on «Von vorne beginnen», before the new run starts. */
  onRestart(): void
  onClose(): void
  children(initial: QuestionRun): ReactNode
}

/** Decides once, when a Lektion opens, where its run begins; asks if it was left halfway. */
export function ResumeGate({ lesson, saved, backdrop, onRestart, onClose, children }: ResumeGateProps) {
  const [stopped] = useState(saved)
  const [initial, setInitial] = useState(() => {
    if (!saved) return startRun(lesson)
    return isHalfFinished(saved) ? null : saved
  })
  if (initial || !stopped) return children(initial ?? startRun(lesson))

  return (
    <>
      {backdrop}
      <ResumeDialog
        title={lesson.title}
        position={positionOf(stopped, lesson)}
        onContinue={() => setInitial(stopped)}
        onRestart={() => {
          onRestart()
          setInitial(startRun(lesson))
        }}
        onClose={onClose}
      />
    </>
  )
}
