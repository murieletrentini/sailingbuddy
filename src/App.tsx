import { useMemo, useState } from 'react'
import { Redirect } from './app/Redirect'
import { hrefFor, useRoute } from './app/route'
import { SeaChart } from './chart/SeaChart'
import { createAppClock } from './clock/appClock'
import { findLesson } from './content/course'
import { course as appCourse } from './content/course.data'
import { DevPage } from './dev/DevPage'
import { buoyState, dueLessons, finishLesson, recordReview } from './progress/progress'
import { createProgressStore } from './progress/progressStore'
import { startReview, startRun } from './progress/run'
import { LessonRun } from './run/LessonRun'
import { ReviewRun } from './run/ReviewRun'
import { deviceStorage } from './storage/browserStorage'

const course = appCourse

export function App() {
  const clock = useMemo(() => createAppClock(deviceStorage), [])
  const store = useMemo(() => createProgressStore(deviceStorage), [])
  const [route, navigate] = useRoute()
  const [, setVersion] = useState(0)
  const refresh = () => setVersion((v) => v + 1)
  const [sailFrom, setSailFrom] = useState<string | undefined>()

  const today = clock.today()
  const progress = store.progress()
  const toChart = () => navigate(hrefFor.chart)

  if (route.name === 'dev') {
    return (
      <DevPage
        clock={clock}
        onJump={(days) => {
          clock.jump(days)
          refresh()
        }}
        onResetTime={() => {
          clock.reset()
          refresh()
        }}
        onResetProgress={() => {
          store.reset()
          refresh()
        }}
      />
    )
  }

  if (route.name === 'lesson') {
    const lesson = findLesson(course, route.id)
    const state = lesson ? buoyState(course, progress, lesson.id, today) : 'locked'
    if (!lesson || state === 'locked') {
      return <Redirect href={hrefFor.chart} navigate={navigate} />
    }
    const practice = state !== 'open'
    const saved = store.lessonRun()
    const initial = !practice && saved?.lessonId === lesson.id ? saved : startRun(lesson)
    return (
      <LessonRun
        key={lesson.id}
        lesson={lesson}
        heading={practice ? `Übung · ${lesson.title}` : lesson.title}
        initial={initial}
        onSave={(run) => {
          if (!practice) store.saveLessonRun(run)
        }}
        endTitle={practice ? 'Übung geschafft' : 'Lektion geschafft'}
        onFinished={() => {
          if (practice) return
          store.saveProgress(finishLesson(store.progress(), lesson.id, clock.today()))
          store.saveLessonRun(null)
        }}
        onDone={() => {
          setSailFrom(practice ? undefined : lesson.id)
          toChart()
        }}
        onClose={() => {
          setSailFrom(undefined)
          toChart()
        }}
      />
    )
  }

  if (route.name === 'review') {
    let initial = store.reviewRun()
    if (!initial) {
      const due = dueLessons(course, progress, today)
      const first = due.length > 0 ? findLesson(course, due[0]) : undefined
      if (!first) {
        return <Redirect href={hrefFor.chart} navigate={navigate} />
      }
      initial = { lessons: due, current: startReview(first) }
      store.saveReviewRun(initial)
    }
    return (
      <ReviewRun
        course={course}
        initial={initial}
        onSave={(run) => store.saveReviewRun(run)}
        onLessonReviewed={(id, hadWrong) => store.saveProgress(recordReview(store.progress(), id, clock.today(), hadWrong))}
        onFinished={() => {
          setSailFrom(undefined)
          toChart()
        }}
        onClose={() => {
          setSailFrom(undefined)
          toChart()
        }}
      />
    )
  }

  return (
    <SeaChart
      course={course}
      progress={progress}
      today={today}
      storage={deviceStorage}
      sailFrom={sailFrom}
      onOpenLesson={(id) => {
        setSailFrom(undefined)
        navigate(hrefFor.lesson(id))
      }}
      onStartReview={() => {
        setSailFrom(undefined)
        navigate(hrefFor.review)
      }}
    />
  )
}
