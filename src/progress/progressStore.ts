import type { DeviceStorage } from '../storage/deviceStorage'
import { emptyProgress, type Progress } from './progress'
import type { QuestionRun, ReviewRun } from './run'

/**
 * Raised when saved data no longer fits the course, which starts everyone afresh.
 * v3: the Lektionen of Kapitel 1 got new numbers (docs/specs/fahrregeln-everyday-rules).
 */
const VERSION = 'v3'

const KEYS = {
  progress: `sailingbuddy.progress.${VERSION}`,
  lessonRun: `sailingbuddy.lessonRun.${VERSION}`,
  reviewRun: `sailingbuddy.reviewRun.${VERSION}`,
} as const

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
export function createProgressStore(storage: DeviceStorage): ProgressStore {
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
    },
  }
}
