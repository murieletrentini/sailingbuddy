import { useState } from 'react'
import { findLesson, type Course } from '../content/course'
import { startReview, type ReviewRun as ReviewRunState } from '../progress/run'
import { LessonRun } from './LessonRun'

interface ReviewRunProps {
  course: Course
  initial: ReviewRunState
  onSave(run: ReviewRunState | null): void
  /** One Lektion's Wiederholung is through; record its result. */
  onLessonReviewed(lessonId: string, hadWrong: boolean): void
  onFinished(): void
  onClose(): void
}

/** Runs the Wiederholung of every fällige Lektion, one after another. */
export function ReviewRun({ course, initial, onSave, onLessonReviewed, onFinished, onClose }: ReviewRunProps) {
  const [state, setState] = useState(initial)

  const lesson = findLesson(course, state.current.lessonId)
  if (!lesson) return null

  const rest = state.lessons.slice(1)
  const nextLesson = rest.length > 0 ? findLesson(course, rest[0]) : undefined
  const next = nextLesson ? { lessons: rest, current: startReview(nextLesson) } : null

  return (
    <LessonRun
      key={lesson.id}
      lesson={lesson}
      heading={`Wiederholung · ${lesson.title}`}
      initial={state.current}
      review
      onSave={(current) => onSave({ ...state, current })}
      endTitle={`Lektion ${lesson.id} wiederholt`}
      endNote={next ? `Noch ${rest.length} zum Wiederholen.` : 'Alle Wiederholungen für heute geschafft.'}
      onFinished={(run) => {
        onLessonReviewed(run.lessonId, run.hadWrong)
        onSave(next)
      }}
      onDone={() => (next ? setState(next) : onFinished())}
      onClose={onClose}
    />
  )
}
