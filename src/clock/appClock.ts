import type { DeviceStorage } from '../storage/deviceStorage'

/** A local calendar date, 'YYYY-MM-DD'. Review rounds count in these. */
export type Day = string

const pad = (n: number) => String(n).padStart(2, '0')

export function toDay(date: Date): Day {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function addDays(day: Day, days: number): Day {
  const [y, m, d] = day.split('-').map(Number)
  return toDay(new Date(y, m - 1, d + days))
}

export const CLOCK_OFFSET_KEY = 'sailingbuddy.clockOffset'

export interface AppClock {
  /** Today in the app: the real date plus the developer time jump. */
  today(): Day
  offsetDays(): number
  jump(days: number): void
  reset(): void
}

/** The app's only source of "today". The jump is for testing review rounds. */
export function createAppClock(storage: DeviceStorage, now: () => Date = () => new Date()): AppClock {
  const offsetDays = () => {
    const n = Number(storage.read(CLOCK_OFFSET_KEY))
    return Number.isFinite(n) ? n : 0
  }
  return {
    today: () => addDays(toDay(now()), offsetDays()),
    offsetDays,
    jump: (days) => storage.write(CLOCK_OFFSET_KEY, String(offsetDays() + days)),
    reset: () => storage.write(CLOCK_OFFSET_KEY, '0'),
  }
}
