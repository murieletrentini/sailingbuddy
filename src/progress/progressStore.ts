import { findLesson, type Course } from '../content/course'
import type { DeviceStorage } from '../storage/deviceStorage'
import { migrateLessonProgress } from './migrate'
import { emptyProgress, type Progress } from './progress'
import { startReview, type QuestionRun, type ReviewRun } from './run'

const KEYS = {
  progress: 'sailingbuddy.progress.v2',
  lessonRun: 'sailingbuddy.lessonRun',
  reviewRun: 'sailingbuddy.reviewRun.v2',
} as const

/** Written by the version that scheduled per Lektion; read once, then left alone (ADR 0004). */
const OLD_KEYS = { progress: 'sailingbuddy.progress', reviewRun: 'sailingbuddy.reviewRun' } as const

function isProgress(value: unknown): value is Progress {
  const isRecord = (v: unknown) => typeof v === 'object' && v !== null && !Array.isArray(v)
  if (!isRecord(value)) return false
  const { finished, facts, shown } = value as Record<string, unknown>
  return Array.isArray(finished) && isRecord(facts) && isRecord(shown)
}

export interface ProgressStore {
  progress(): Progress
  saveProgress(progress: Progress): void
  /** The unfinished run of the open Lektion, for resuming. */
  lessonRun(): QuestionRun | null
  saveLessonRun(run: QuestionRun | null): void
  reviewRun(): ReviewRun | null
  saveReviewRun(run: ReviewRun | null): void
  /** Deletes all progress and run positions on this device. */
  reset(): void
}

/** Progress and resume positions, kept through device storage (ADR 0001). */
export function createProgressStore(storage: DeviceStorage, course: Course): ProgressStore {
  function read<T>(key: string, fallback: T): T {
    const raw = storage.read(key)
    if (!raw) return fallback
    try {
      return (JSON.parse(raw) as T) ?? fallback
    } catch {
      return fallback
    }
  }
  const write = (key: string, value: unknown) => storage.write(key, JSON.stringify(value))

  function savedProgress(): Progress | null {
    const saved = read<unknown>(KEYS.progress, null)
    return isProgress(saved) ? saved : null
  }

  if (!savedProgress()) {
    // The unfinished Lektion starts again at its Fragen: its Fragen may have changed since.
    const run = read<QuestionRun | null>(KEYS.lessonRun, null)
    const lesson = run ? findLesson(course, run.lessonId) : undefined
    if (run) write(KEYS.lessonRun, lesson ? startReview(lesson) : null)
    // Progress last: if the app closes in between, the next start does it all again.
    write(KEYS.progress, migrateLessonProgress(course, read<unknown>(OLD_KEYS.progress, null)))
  }

  return {
    progress: () => savedProgress() ?? emptyProgress(),
    saveProgress: (p) => write(KEYS.progress, p),
    lessonRun: () => read<QuestionRun | null>(KEYS.lessonRun, null),
    saveLessonRun: (r) => write(KEYS.lessonRun, r),
    reviewRun: () => read<ReviewRun | null>(KEYS.reviewRun, null),
    saveReviewRun: (r) => write(KEYS.reviewRun, r),
    reset() {
      write(KEYS.progress, emptyProgress())
      write(KEYS.lessonRun, null)
      write(KEYS.reviewRun, null)
      write(OLD_KEYS.progress, {})
      write(OLD_KEYS.reviewRun, null)
    },
  }
}
