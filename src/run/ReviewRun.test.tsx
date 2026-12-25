import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Course } from '../content/course'
import { emptyProgress, recordAnswer, type Progress } from '../progress/progress'
import { startPortion } from '../progress/review'
import { frage, lektion } from '../test/course'
import { ReviewRun } from './ReviewRun'

const monday = '2026-12-14'

/** A Wiederholung over `count` due Fakten, each with one Frage; the first answer is always right. */
function start(count: number) {
  const n = Array.from({ length: count }, (_, i) => i + 1)
  const course: Course = {
    chapters: [{ id: '1', title: '', lessons: [lektion('1.1', n.map((i) => frage(`q${i}`, `f${i}`)), { steps: [{ id: 's1', text: 'Schritt eins', factIds: ['f1'] }] })] }],
  }
  let progress: Progress = { ...emptyProgress(), finished: ['1.1'], facts: Object.fromEntries(n.map((i) => [`f${i}`, { round: 1 as const, due: monday }])) }
  const onSave = vi.fn()
  const onClose = vi.fn()
  render(
    <ReviewRun
      course={course}
      initial={startPortion(course, progress, monday)!}
      progress={() => progress}
      today={() => monday}
      onAnswered={(question, judgement, mayMoveUp) => (progress = recordAnswer(progress, question, judgement, monday, { mayMoveUp }))}
      onSave={onSave}
      onClose={onClose}
    />,
  )
  const user = userEvent.setup()
  const press = (name: string) => user.click(screen.getByRole('button', { name }))
  async function answer(...ticks: number[]) {
    for (const i of ticks) await user.click(screen.getAllByRole('checkbox')[i])
    await press('Antwort prüfen')
    await press('Weiter')
  }
  return { answer, press, onSave, onClose, facts: () => progress.facts }
}

describe('a Wiederholung', () => {
  it('moves a Fakt up on a right first attempt and ends with the Punkte', async () => {
    const { answer, press, facts, onSave, onClose } = start(2)
    expect(screen.getByText('Wiederholung · Frage 1 von 2')).toBeVisible()
    await answer(0)
    await answer(0)
    expect(facts()).toEqual({ f1: { round: 2, due: '2026-12-17' }, f2: { round: 2, due: '2026-12-17' } })
    expect(screen.getByRole('heading', { name: 'Wiederholung geschafft' })).toBeVisible()
    expect(screen.getByText('6 von 6 Punkten beim ersten Versuch')).toBeVisible()
    expect(screen.getByText('Für heute ist nichts mehr zu wiederholen.')).toBeVisible()
    expect(onSave.mock.lastCall![0]).toBeNull()
    await press('Weiter')
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('shows the Schritt, brings the Frage back, and keeps the reset after a right second attempt', async () => {
    const { answer, press, facts } = start(2)
    await answer(1)
    expect(screen.getByText('Schritt eins')).toBeVisible()
    await press('Weiter')
    await answer(0)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Frage q1')
    await answer(0)
    expect(screen.getByRole('heading', { name: 'Wiederholung geschafft' })).toBeVisible()
    expect(facts().f1).toEqual({ round: 1, due: '2026-12-15' })
  })

  it('offers another portion when more than 10 Fragen are due', async () => {
    const { answer, press, onClose, facts } = start(12)
    for (let i = 0; i < 10; i++) await answer(0)
    expect(screen.getByText('Heute sind noch 2 Fragen fällig.')).toBeVisible()
    await press('Weitere Fragen')
    expect(screen.getByText('Wiederholung · Frage 1 von 2')).toBeVisible()
    await answer(0)
    await answer(0)
    expect(screen.getByText('6 von 6 Punkten beim ersten Versuch')).toBeVisible()
    expect(Object.values(facts()).every((f) => 'round' in f && f.round === 2)).toBe(true)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('lets the learner stop after a portion', async () => {
    const { answer, press, onClose } = start(11)
    for (let i = 0; i < 10; i++) await answer(0)
    expect(screen.getByText('Heute ist noch 1 Frage fällig.')).toBeVisible()
    await press('Zur Seekarte')
    expect(onClose).toHaveBeenCalledOnce()
  })
})
