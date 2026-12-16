import type { DeviceStorage } from '../storage/deviceStorage'
import type { Progress } from './progress'
import type { QuestionRun, ReviewRun } from './run'

const KEYS = {
  progress: 'sailingbuddy.progress',
  lessonRun: 'sailingbuddy.lessonRun',
  reviewRun: 'sailingbuddy.reviewRun',
} as const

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

  return {
    progress: () => read<Progress>(KEYS.progress, {}),
    saveProgress: (p) => write(KEYS.progress, p),
    lessonRun: () => read<QuestionRun | null>(KEYS.lessonRun, null),
    saveLessonRun: (r) => write(KEYS.lessonRun, r),
    reviewRun: () => read<ReviewRun | null>(KEYS.reviewRun, null),
    saveReviewRun: (r) => write(KEYS.reviewRun, r),
    reset() {
      write(KEYS.progress, {})
      write(KEYS.lessonRun, null)
      write(KEYS.reviewRun, null)
    },
  }
}
