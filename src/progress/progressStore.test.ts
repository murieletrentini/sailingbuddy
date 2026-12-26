import { describe, expect, it } from 'vitest'
import { testCourse as course } from '../test/course'
import { createDeviceStorage, type DeviceStorage } from '../storage/deviceStorage'
import { emptyProgress, finishLesson } from './progress'
import { createProgressStore } from './progressStore'
import { answer, startRun } from './run'

const lesson = course.chapters[0].lessons[0]
const newStorage = () => createDeviceStorage(localStorage)
const open = (storage: DeviceStorage = newStorage()) => createProgressStore(storage)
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
      localStorage.setItem('sailingbuddy.progress.v3', broken)
      expect(open().progress()).toEqual(emptyProgress())
    }
  })
})

describe('progress saved by earlier versions', () => {
  // The Lektionen have new numbers since then, and nobody had real progress yet (docs/specs/fahrregeln-everyday-rules).
  const saveOld = () => {
    localStorage.setItem('sailingbuddy.progress', JSON.stringify({ '1.1': { round: 2, due: '2026-12-20' } }))
    localStorage.setItem('sailingbuddy.progress.v2', JSON.stringify(finished))
    localStorage.setItem('sailingbuddy.lessonRun', JSON.stringify(startRun(lesson)))
    localStorage.setItem('sailingbuddy.reviewRun.v2', JSON.stringify(portion))
  }

  it('is left behind: the app starts empty', () => {
    saveOld()
    const store = open()
    expect(store.progress()).toEqual(emptyProgress())
    expect(store.lessonRun()).toBeNull()
    expect(store.reviewRun()).toBeNull()
  })

  it('is left behind only once: new progress survives the next start', () => {
    saveOld()
    open().saveProgress(finished)
    expect(open().progress()).toEqual(finished)
  })

  it('does not touch the chosen theme', () => {
    saveOld()
    newStorage().write('theme', 'dark')
    open()
    expect(newStorage().read('theme')).toBe('dark')
  })
})

it('a reset deletes progress and run positions', () => {
  const store = open()
  store.saveProgress(finished)
  store.saveLessonRun(startRun(lesson))
  store.saveReviewRun(portion)
  store.reset()
  for (const s of [store, open()]) {
    expect(s.progress()).toEqual(emptyProgress())
    expect(s.lessonRun()).toBeNull()
    expect(s.reviewRun()).toBeNull()
  }
})
