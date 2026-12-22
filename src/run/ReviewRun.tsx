import { useState } from 'react'
import { Button } from '../components/Button'
import { findLesson, type Course } from '../content/course'
import { startReview, type QuestionRun, type ReviewRun as ReviewRunState } from '../progress/run'
import { LessonRun } from './LessonRun'
import styles from './QuestionScreen.module.css'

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
  const [reviewed, setReviewed] = useState<string | null>(null)

  if (reviewed) {
    const more = state.lessons.length > 0
    return (
      <main className={styles.page}>
        <div className={styles.interlude} role="status">
          <h1 className={styles.question}>Lektion {reviewed} wiederholt</h1>
          <p className={styles.meta}>{more ? `Noch ${state.lessons.length} zum Wiederholen.` : 'Alle Wiederholungen für heute geschafft.'}</p>
          <Button
            onClick={() => {
              setReviewed(null)
              if (!more) onFinished()
            }}
          >
            Weiter
          </Button>
        </div>
      </main>
    )
  }

  const lesson = findLesson(course, state.current.lessonId)
  if (!lesson) return null

  function done(run: QuestionRun) {
    onLessonReviewed(run.lessonId, run.hadWrong)
    const rest = state.lessons.slice(1)
    const nextLesson = rest.length > 0 ? findLesson(course, rest[0]) : undefined
    const next = nextLesson ? { lessons: rest, current: startReview(nextLesson) } : null
    onSave(next)
    setState(next ?? { lessons: [], current: run })
    setReviewed(run.lessonId)
  }

  return (
    <LessonRun
      key={lesson.id}
      lesson={lesson}
      heading={`Wiederholung · ${lesson.title}`}
      initial={state.current}
      review
      onSave={(current) => onSave({ ...state, current })}
      onDone={done}
      onClose={onClose}
    />
  )
}
