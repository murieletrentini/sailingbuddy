import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { testCourse as course } from '../test/course'
import { createDeviceStorage, type DeviceStorage } from '../storage/deviceStorage'
import { emptyProgress, finishLesson } from './progress'
import { createProgressStore } from './progressStore'
import { answer, startRun } from './run'

const lesson = course.chapters[0].lessons[0]
const OLD_PROGRESS = 'sailingbuddy.progress'
const newStorage = () => createDeviceStorage(localStorage)
const open = (storage: DeviceStorage = newStorage()) => createProgressStore(storage, course)
const finished = finishLesson(course, emptyProgress(), '1.1', '2026-12-14')
const portion = { day: '2026-12-15', questions: ['q1'], current: { lessonId: '', queue: ['q1'], answered: 0 } }

describe('progress store', () => {
  it('starts empty', () => {
    const store = open()
    expect(store.progress()).toEqual(emptyProgress())
    expect(store.lessonRun()).toBeNull()
    expect(store.reviewRun()).toBeNull()
  })

  it('keeps progress and run positions on the device', () => {
    const store = open()
    store.saveProgress(finished)
    store.saveLessonRun(answer(startRun(lesson), { full: true, points: 3 }))
    store.saveReviewRun(portion)

    const reopened = open()
    expect(reopened.progress()).toEqual(finished)
    expect(reopened.lessonRun()?.queue).toEqual(['q2'])
    expect(reopened.lessonRun()?.points).toEqual({ q1: 3 })
    expect(reopened.reviewRun()).toEqual(portion)
  })

  it('clears a finished run', () => {
    const store = open()
    store.saveLessonRun(startRun(lesson))
    store.saveLessonRun(null)
    expect(store.lessonRun()).toBeNull()
  })

  it('treats unreadable data as empty', () => {
    for (const broken of ['{broken', '7', '"x"', '[]', '{"finished":3}']) {
      localStorage.clear()
      localStorage.setItem('sailingbuddy.progress.v2', broken)
      expect(open().progress()).toEqual(emptyProgress())
      localStorage.setItem(OLD_PROGRESS, broken)
      expect(open().progress().facts).toEqual({})
    }
  })
})

describe('progress saved by the version per Lektion', () => {
  const old = JSON.stringify({ '1.1': { round: 2, due: '2026-12-20' } })

  it('is taken over on the first start and stays on the device', () => {
    localStorage.setItem(OLD_PROGRESS, old)
    expect(open().progress()).toMatchObject({ finished: ['1.1'], facts: { a: { round: 2, due: '2026-12-20' } } })
    expect(localStorage.getItem(OLD_PROGRESS)).toBe(old)
  })

  it('is taken over only once, so later progress is not overwritten', () => {
    localStorage.setItem(OLD_PROGRESS, old)
    const store = open()
    store.saveProgress({ ...store.progress(), facts: { a: { sicher: true } } })
    expect(open().progress().facts).toEqual({ a: { sicher: true } })
  })

  it('changes nothing on the device when the app is opened again, whatever was saved', () => {
    const entry = fc.oneof(fc.record({ round: fc.constantFrom(1, 2, 3), due: fc.constantFrom('2026-12-01', '2026-12-20', '2027-01-03') }), fc.constant({ sicher: true }))
    fc.assert(
      fc.property(fc.dictionary(fc.constantFrom('1.1', '1.2', '2.1', '2.2'), entry), fc.boolean(), (saved, halfway) => {
        localStorage.clear()
        localStorage.setItem(OLD_PROGRESS, JSON.stringify(saved))
        if (halfway) localStorage.setItem('sailingbuddy.lessonRun', JSON.stringify({ lessonId: '1.1', queue: ['q2'], answered: 1, step: 0 }))
        open()
        const once = { ...localStorage }
        open()
        expect({ ...localStorage }).toEqual(once)
      }),
    )
  })

  it('restarts a half-finished Lektion from its first Schritt and drops a half-finished Wiederholung', () => {
    const run = { lessonId: '1.1', queue: ['q2'], answered: 1, step: 5 }
    localStorage.setItem('sailingbuddy.lessonRun', JSON.stringify(run))
    localStorage.setItem('sailingbuddy.reviewRun', JSON.stringify({ lessons: ['1.1'], current: run }))
    const store = open()
    // No saved run: the Lektion opens from the start, so no Frage comes before its Schritte
    expect(store.lessonRun()).toBeNull()
    expect(store.reviewRun()).toBeNull()
  })

  it('does not come back after a reset', () => {
    localStorage.setItem(OLD_PROGRESS, old)
    const store = open()
    store.saveLessonRun(startRun(lesson))
    store.saveReviewRun(portion)
    store.reset()
    for (const s of [store, open()]) {
      expect(s.progress()).toEqual(emptyProgress())
      expect(s.lessonRun()).toBeNull()
      expect(s.reviewRun()).toBeNull()
    }
    expect(localStorage.getItem(OLD_PROGRESS)).not.toContain('1.1')
  })
})
