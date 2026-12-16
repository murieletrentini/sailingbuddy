import { describe, expect, it } from 'vitest'
import { createDeviceStorage } from '../storage/deviceStorage'
import { addDays, createAppClock, toDay } from './appClock'

describe('calendar days', () => {
  it('uses the local calendar date, not the hour', () => {
    expect(toDay(new Date(2026, 11, 14, 23, 59))).toBe('2026-12-14')
    expect(toDay(new Date(2026, 11, 15, 0, 1))).toBe('2026-12-15')
  })

  it('adds days across month and year ends', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01')
    expect(addDays('2026-02-26', 3)).toBe('2026-03-01')
    expect(addDays('2026-12-28', 7)).toBe('2027-01-04')
  })
})

describe('app clock', () => {
  const evening = () => new Date(2026, 11, 14, 21, 0)

  it('starts at the real date', () => {
    const clock = createAppClock(createDeviceStorage(localStorage), evening)
    expect(clock.today()).toBe('2026-12-14')
    expect(clock.offsetDays()).toBe(0)
  })

  it('jumps forward by days and remembers the jump on the device', () => {
    const storage = createDeviceStorage(localStorage)
    createAppClock(storage, evening).jump(3)

    const reopened = createAppClock(storage, evening)
    expect(reopened.offsetDays()).toBe(3)
    expect(reopened.today()).toBe('2026-12-17')
  })

  it('resets the jump', () => {
    const clock = createAppClock(createDeviceStorage(localStorage), evening)
    clock.jump(7)
    clock.reset()
    expect(clock.today()).toBe('2026-12-14')
  })
})
