import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import type { Day } from '../clock/appClock'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { Chip } from '../components/Chip'
import { ThemeSwitch } from '../components/ThemeSwitch'
import { Wordmark } from '../components/Wordmark'
import { chapterOf, type Course } from '../content/course'
import { buoyState, lastReachableChapter, nextLesson, type BuoyState, type Progress } from '../progress/progress'
import type { DeviceStorage } from '../storage/deviceStorage'
import { BoatIcon, BuoyIcon } from './BuoyIcon'
import { buoyPositions, CHART_HEIGHT, CHART_WIDTH, ROUTE_ENTRY, ROUTE_EXIT, routePath, toPercent, type Point } from './layout'
import styles from './SeaChart.module.css'

const STATE_LABEL: Record<BuoyState, string> = {
  locked: 'gesperrt',
  open: 'nächste Lektion',
  finished: 'abgeschlossen',
  due: 'zum Wiederholen',
  sicher: 'sicher',
}

const HINT_MS = 4000
const SWIPE_PX = 50

interface SeaChartProps {
  course: Course
  progress: Progress
  today: Day
  /** Fragen waiting in today's Wiederholung. */
  reviewCount: number
  storage: DeviceStorage
  /** Lesson just finished: the boat sails from its buoy to the next one. */
  sailFrom?: string
  onOpenLesson(id: string): void
  onStartReview(): void
}

/** The Seekarte: one chapter's stretch of the Route at a time. */
export function SeaChart({ course, progress, today, reviewCount, storage, sailFrom, onOpenLesson, onStartReview }: SeaChartProps) {
  const next = nextLesson(course, progress)
  const boatChapter = next ? chapterOf(course, next.id) : course.chapters.length - 1
  const lastChapter = lastReachableChapter(course, progress)
  const [shown, setShown] = useState(boatChapter)
  const [hint, setHint] = useState<string | null>(null)

  useEffect(() => {
    if (!hint) return
    const t = setTimeout(() => setHint(null), HINT_MS)
    return () => clearTimeout(t)
  }, [hint])

  const chapter = course.chapters[shown]
  const positions = buoyPositions(chapter.lessons.length)

  function tapBuoy(id: string, state: BuoyState) {
    if (state === 'locked') setHint(next ? `Zuerst Lektion ${next.id} abschliessen` : null)
    else onOpenLesson(id)
  }

  const swipeStart = useRef<number | null>(null)
  const go = (delta: number) => setShown((c) => Math.min(lastChapter, Math.max(0, c + delta)))
  const onPointerDown = (e: PointerEvent) => (swipeStart.current = e.clientX)
  const onPointerUp = (e: PointerEvent) => {
    if (swipeStart.current === null) return
    const dx = e.clientX - swipeStart.current
    swipeStart.current = null
    if (dx <= -SWIPE_PX) go(1)
    else if (dx >= SWIPE_PX) go(-1)
  }

  const boatIndex = next && shown === boatChapter ? chapter.lessons.findIndex((l) => l.id === next.id) : -1
  const fromIndex = sailFrom ? chapter.lessons.findIndex((l) => l.id === sailFrom) : -1

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Wordmark as="h1" />
        <Chip>Kat. D</Chip>
        <ThemeSwitch storage={storage} />
      </header>

      {reviewCount > 0 && (
        <button type="button" className={styles.banner} onClick={onStartReview}>
          {reviewCount === 1 ? '1 Frage zum Wiederholen' : `${reviewCount} Fragen zum Wiederholen`}
        </button>
      )}

      <section className={styles.chartSection} aria-labelledby="chapter-title">
        <div className={styles.chapterNav}>
          {shown > 0 ? (
            <button type="button" className={styles.navButton} aria-label="Vorheriges Kapitel" onClick={() => go(-1)}>
              ‹
            </button>
          ) : (
            <span className={styles.navPlaceholder} />
          )}
          <h2 id="chapter-title" className={styles.chapterTitle}>
            {chapter.title}
          </h2>
          {shown < lastChapter ? (
            <button type="button" className={styles.navButton} aria-label="Nächstes Kapitel" onClick={() => go(1)}>
              ›
            </button>
          ) : (
            <span className={styles.navPlaceholder} />
          )}
        </div>

        <div
          className={styles.chart}
          data-testid="chart"
          style={{ '--chart-art': `url(${import.meta.env.BASE_URL}seekarte.webp)` } as CSSProperties}
          onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (swipeStart.current = null)}>
          <svg className={styles.route} viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
            <path d={routePath([ROUTE_ENTRY, ...positions, ROUTE_EXIT])} vectorEffect="non-scaling-stroke" />
          </svg>
          {chapter.lessons.map((lesson, i) => {
            const state = buoyState(course, progress, lesson.id, today)
            return (
              <button
                key={lesson.id}
                type="button"
                className={styles.buoy}
                data-state={state}
                style={toPercent(positions[i])}
                aria-label={`${lesson.title}, ${STATE_LABEL[state]}`}
                onClick={() => tapBuoy(lesson.id, state)}
              >
                <BuoyIcon state={state} />
                <span className={styles.buoyNumber} aria-hidden="true">
                  {lesson.id}
                </span>
              </button>
            )
          })}
          {boatIndex >= 0 && (
            <Boat key={`${shown}-${boatIndex}`} from={fromIndex >= 0 ? positions[fromIndex] : sailFrom ? ROUTE_ENTRY : positions[boatIndex]} to={positions[boatIndex]} />
          )}
        </div>
        <p role="status" className={styles.hint}>
          {hint}
        </p>
      </section>

      <Card className={styles.nextCard}>
        {next ? (
          <>
            <p className={styles.nextLabel}>Nächste Lektion</p>
            <h2 className={styles.nextTitle}>{next.title}</h2>
            <Button onClick={() => onOpenLesson(next.id)}>Weiter</Button>
          </>
        ) : (
          <>
            <h2 className={styles.nextTitle}>Alle Lektionen geschafft</h2>
            <p className={styles.nextText}>Die Wiederholungen kommen weiterhin an ihren Tagen.</p>
          </>
        )}
      </Card>
    </main>
  )
}

/** Sits at `to`; when it starts elsewhere, it sails there once mounted. */
function Boat({ from, to }: { from: Point; to: Point }) {
  const [at, setAt] = useState(from)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setAt(to))
    return () => cancelAnimationFrame(frame)
  }, [to])
  return (
    <span className={styles.boat} style={toPercent(at)} data-testid="boat">
      <BoatIcon />
    </span>
  )
}
