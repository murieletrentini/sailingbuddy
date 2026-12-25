import { describe, expect, it } from 'vitest'
import { createDeviceStorage } from '../storage/deviceStorage'
import { finishLesson } from './progress'
import { createProgressStore } from './progressStore'
import { answer, startRun } from './run'

const lesson = {
  id: '1.1',
  title: 'Lektion 1.1',
  questions: ['a', 'b'].map((id) => ({ id, text: id, answers: [{ text: 'x', right: true }] })),
}

describe('progress store', () => {
  it('starts empty', () => {
    const store = createProgressStore(createDeviceStorage(localStorage))
    expect(store.progress()).toEqual({})
    expect(store.lessonRun()).toBeNull()
    expect(store.reviewRun()).toBeNull()
  })

  it('keeps progress and run positions on the device', () => {
    const storage = createDeviceStorage(localStorage)
    const store = createProgressStore(storage)
    store.saveProgress(finishLesson({}, '1.1', '2026-12-14'))
    store.saveLessonRun(answer(startRun(lesson), { full: true, points: 1 }))
    store.saveReviewRun({ lessons: ['1.1'], current: startRun(lesson) })

    const reopened = createProgressStore(storage)
    expect(reopened.progress()['1.1']).toEqual({ round: 1, due: '2026-12-15' })
    expect(reopened.lessonRun()?.queue).toEqual(['b'])
    expect(reopened.lessonRun()?.points).toEqual({ a: 1 })
    expect(reopened.reviewRun()?.lessons).toEqual(['1.1'])
  })

  it('clears a finished run', () => {
    const store = createProgressStore(createDeviceStorage(localStorage))
    store.saveLessonRun(startRun(lesson))
    store.saveLessonRun(null)
    expect(store.lessonRun()).toBeNull()
  })

  it('deletes everything on reset', () => {
    const store = createProgressStore(createDeviceStorage(localStorage))
    store.saveProgress(finishLesson({}, '1.1', '2026-12-14'))
    store.saveLessonRun(startRun(lesson))
    store.saveReviewRun({ lessons: ['1.1'], current: startRun(lesson) })
    store.reset()
    expect(store.progress()).toEqual({})
    expect(store.lessonRun()).toBeNull()
    expect(store.reviewRun()).toBeNull()
  })

  it('treats unreadable data as empty', () => {
    const storage = createDeviceStorage(localStorage)
    storage.write('sailingbuddy.progress', '{broken')
    expect(createProgressStore(storage).progress()).toEqual({})
  })
})
