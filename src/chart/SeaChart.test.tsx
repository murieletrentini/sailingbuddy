import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Course } from '../content/course'
import { emptyProgress, finishLesson, type Progress } from '../progress/progress'
import { createDeviceStorage } from '../storage/deviceStorage'
import { frage, lektion } from '../test/course'
import { SeaChart } from './SeaChart'

const lesson = (id: string) => lektion(id, [frage(`q${id}`, `f${id}`)])
const course: Course = {
  chapters: [
    { id: '1', title: 'Kapitel 1', lessons: [lesson('1.1'), lesson('1.2'), lesson('1.3')] },
    { id: '2', title: 'Kapitel 2', lessons: [lesson('2.1')] },
  ],
}
const monday = '2026-12-14'

function renderChart(progress: Progress, { today = monday, reviewCount = 0 } = {}) {
  const onOpenLesson = vi.fn()
  const onStartReview = vi.fn()
  render(
    <SeaChart
      course={course}
      progress={progress}
      today={today}
      reviewCount={reviewCount}
      storage={createDeviceStorage(localStorage)}
      onOpenLesson={onOpenLesson}
      onStartReview={onStartReview}
    />,
  )
  return { onOpenLesson, onStartReview }
}

describe('SeaChart', () => {
  it('labels every buoy with its state, not by colour alone', () => {
    let p = finishLesson(course, emptyProgress(), '1.1', '2026-12-10')
    p = finishLesson(course, p, '1.2', monday)
    renderChart(p)
    expect(screen.getByRole('button', { name: 'Lektion 1.1, zum Wiederholen' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Lektion 1.2, abgeschlossen' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Lektion 1.3, nächste Lektion' })).toBeInTheDocument()
  })

  it('marks a sicher lesson', () => {
    renderChart({ ...emptyProgress(), finished: ['1.1'], facts: { 'f1.1': { sicher: true } } })
    expect(screen.getByRole('button', { name: 'Lektion 1.1, sicher' })).toBeInTheDocument()
  })

  it('shows a hint when a locked buoy is tapped', async () => {
    renderChart(emptyProgress())
    await userEvent.click(screen.getByRole('button', { name: 'Lektion 1.3, gesperrt' }))
    expect(screen.getByRole('status')).toHaveTextContent('Zuerst Lektion 1.1 abschliessen')
  })

  it('opens the next lesson from the Weiter card', async () => {
    const { onOpenLesson } = renderChart(finishLesson(course, emptyProgress(), '1.1', monday))
    expect(screen.getByText('Lektion 1.2', { selector: 'h2' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Weiter' }))
    expect(onOpenLesson).toHaveBeenCalledWith('1.2')
  })

  it('opens a finished lesson for practice from its buoy', async () => {
    const { onOpenLesson } = renderChart(finishLesson(course, emptyProgress(), '1.1', monday))
    await userEvent.click(screen.getByRole('button', { name: 'Lektion 1.1, abgeschlossen' }))
    expect(onOpenLesson).toHaveBeenCalledWith('1.1')
  })

  it('says how many Fragen are to review', async () => {
    const { onStartReview } = renderChart(emptyProgress(), { reviewCount: 8 })
    await userEvent.click(screen.getByRole('button', { name: '8 Fragen zum Wiederholen' }))
    expect(onStartReview).toHaveBeenCalled()
  })

  it('says so in the singular too', () => {
    renderChart(emptyProgress(), { reviewCount: 1 })
    expect(screen.getByRole('button', { name: '1 Frage zum Wiederholen' })).toBeInTheDocument()
  })

  it('has no banner when nothing is to review', () => {
    renderChart(finishLesson(course, emptyProgress(), '1.1', monday))
    expect(screen.queryByRole('button', { name: /zum Wiederholen$/ })).toBeNull()
  })

  it('opens at the boat chapter and only goes back, not past it', async () => {
    let p: Progress = emptyProgress()
    for (const id of ['1.1', '1.2', '1.3']) p = finishLesson(course, p, id, monday)
    renderChart(p)
    expect(screen.getByRole('heading', { name: 'Kapitel 2' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Nächstes Kapitel' })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Vorheriges Kapitel' }))
    expect(screen.getByRole('heading', { name: 'Kapitel 1' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nächstes Kapitel' })).toBeInTheDocument()
  })

  it('hides later chapters', () => {
    renderChart(emptyProgress())
    expect(screen.queryByRole('button', { name: 'Nächstes Kapitel' })).toBeNull()
    expect(screen.queryByText('Lektion 2.1')).toBeNull()
  })

  it('says when the route is done', () => {
    let p: Progress = emptyProgress()
    for (const id of ['1.1', '1.2', '1.3', '2.1']) p = finishLesson(course, p, id, monday)
    renderChart(p)
    expect(screen.getByText('Alle Lektionen geschafft')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Weiter' })).toBeNull()
  })
})
