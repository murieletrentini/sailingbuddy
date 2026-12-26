import { useMemo, useState } from 'react'
import { Redirect } from './app/Redirect'
import { hrefFor, useRoute } from './app/route'
import { SeaChart } from './chart/SeaChart'
import { createAppClock } from './clock/appClock'
import { findLesson } from './content/course'
import { course as appCourse } from './content/course.data'
import { DevPage } from './dev/DevPage'
import { buoyState, finishLesson, recordAnswer, startNewFacts } from './progress/progress'
import { createProgressStore } from './progress/progressStore'
import { pickQuestions, resumablePortion, startPortion } from './progress/review'
import { resumableRun } from './progress/run'
import { LessonRun } from './run/LessonRun'
import { ResumeGate } from './run/ResumeGate'
import { ReviewRun } from './run/ReviewRun'
import { deviceStorage } from './storage/browserStorage'

const course = appCourse

export function App() {
  const clock = useMemo(() => createAppClock(deviceStorage), [])
  const store = useMemo(() => {
    const opened = createProgressStore(deviceStorage, course)
    opened.saveProgress(startNewFacts(course, opened.progress(), clock.today()))
    return opened
  }, [clock])
  const [route, navigate] = useRoute()
  const [, setVersion] = useState(0)
  const refresh = () => setVersion((v) => v + 1)
  const [sailFrom, setSailFrom] = useState<string | undefined>()

  const today = clock.today()
  const progress = store.progress()
  const toChart = () => navigate(hrefFor.chart)

  function seaChart() {
    const savedPortion = resumablePortion(course, store.reviewRun(), today)
    return (
      <SeaChart
        course={course}
        progress={progress}
        today={today}
        reviewCount={savedPortion ? savedPortion.current.queue.length : pickQuestions(course, progress, today).length}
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
    const close = () => {
      setSailFrom(undefined)
      toChart()
    }
    return (
      <ResumeGate
        key={lesson.id}
        lesson={lesson}
        saved={practice ? null : resumableRun(lesson, store.lessonRun())}
        backdrop={seaChart()}
        onRestart={() => store.saveLessonRun(null)}
        onClose={close}
      >
        {(initial) => (
          <LessonRun
            lesson={lesson}
            heading={practice ? `Übung · ${lesson.title}` : lesson.title}
            initial={initial}
            onAnswered={(question, judgement) => {
              // In a Lektion mistakes count, but only a Wiederholung moves Fakten up.
              if (!practice) store.saveProgress(recordAnswer(store.progress(), question, judgement, clock.today(), { mayMoveUp: false }))
            }}
            onSave={(run) => {
              if (!practice) store.saveLessonRun(run)
            }}
            endTitle={practice ? 'Übung geschafft' : 'Lektion geschafft'}
            onFinished={() => {
              if (practice) return
              store.saveProgress(finishLesson(course, store.progress(), lesson.id, clock.today()))
              store.saveLessonRun(null)
            }}
            onDone={() => {
              setSailFrom(practice ? undefined : lesson.id)
              toChart()
            }}
            onClose={close}
          />
        )}
      </ResumeGate>
    )
  }

  if (route.name === 'review') {
    const saved = resumablePortion(course, store.reviewRun(), today)
    const portion = saved ?? startPortion(course, progress, today)
    if (!portion) {
      return <Redirect href={hrefFor.chart} navigate={navigate} />
    }
    return (
      <ReviewRun
        course={course}
        initial={portion}
        progress={store.progress}
        today={clock.today}
        onAnswered={(question, judgement, mayMoveUp) =>
          store.saveProgress(recordAnswer(store.progress(), question, judgement, clock.today(), { mayMoveUp }))
        }
        onSave={(run) => store.saveReviewRun(run)}
        onClose={() => {
          setSailFrom(undefined)
          toChart()
        }}
      />
    )
  }

  return seaChart()
}
