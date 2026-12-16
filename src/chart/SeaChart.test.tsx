import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Course } from '../content/course'
import { finishLesson, type Progress } from '../progress/progress'
import { createDeviceStorage } from '../storage/deviceStorage'
import { SeaChart } from './SeaChart'

const lesson = (id: string) => ({ id, title: `Lektion ${id}`, questions: [] })
const course: Course = {
  chapters: [
    { id: '1', title: 'Kapitel 1', lessons: [lesson('1.1'), lesson('1.2'), lesson('1.3')] },
    { id: '2', title: 'Kapitel 2', lessons: [lesson('2.1')] },
  ],
}
const monday = '2026-12-14'

function renderChart(progress: Progress, today = monday) {
  const onOpenLesson = vi.fn()
  const onStartReview = vi.fn()
  render(
    <SeaChart
      course={course}
      progress={progress}
      today={today}
      storage={createDeviceStorage(localStorage)}
      onOpenLesson={onOpenLesson}
      onStartReview={onStartReview}
    />,
  )
  return { onOpenLesson, onStartReview }
}

describe('SeaChart', () => {
  it('labels every buoy with its state, not by colour alone', () => {
    let p = finishLesson({}, '1.1', '2026-12-10')
    p = finishLesson(p, '1.2', monday)
    renderChart(p)
    expect(screen.getByRole('button', { name: 'Lektion 1.1, zum Wiederholen' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Lektion 1.2, abgeschlossen' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Lektion 1.3, nächste Lektion' })).toBeInTheDocument()
  })

  it('marks a sicher lesson', () => {
    renderChart({ '1.1': { sicher: true } })
    expect(screen.getByRole('button', { name: 'Lektion 1.1, sicher' })).toBeInTheDocument()
  })

  it('shows a hint when a locked buoy is tapped', async () => {
    renderChart({})
    await userEvent.click(screen.getByRole('button', { name: 'Lektion 1.3, gesperrt' }))
    expect(screen.getByRole('status')).toHaveTextContent('Zuerst Lektion 1.1 abschliessen')
  })

  it('opens the next lesson from the Weiter card', async () => {
    const { onOpenLesson } = renderChart(finishLesson({}, '1.1', monday))
    expect(screen.getByText('Lektion 1.2', { selector: 'h2' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Weiter' }))
    expect(onOpenLesson).toHaveBeenCalledWith('1.2')
  })

  it('opens a finished lesson for practice from its buoy', async () => {
    const { onOpenLesson } = renderChart(finishLesson({}, '1.1', monday))
    await userEvent.click(screen.getByRole('button', { name: 'Lektion 1.1, abgeschlossen' }))
    expect(onOpenLesson).toHaveBeenCalledWith('1.1')
  })

  it('shows the review banner in singular and plural', async () => {
    let p = finishLesson({}, '1.1', '2026-12-10')
    const first = renderChart(p)
    await userEvent.click(screen.getByRole('button', { name: '1 Lektion zum Wiederholen' }))
    expect(first.onStartReview).toHaveBeenCalled()
  })

  it('counts several due lessons', () => {
    let p = finishLesson({}, '1.1', '2026-12-10')
    p = finishLesson(p, '1.2', '2026-12-10')
    renderChart(p)
    expect(screen.getByRole('button', { name: '2 Lektionen zum Wiederholen' })).toBeInTheDocument()
  })

  it('has no banner when nothing is due', () => {
    renderChart(finishLesson({}, '1.1', monday))
    expect(screen.queryByRole('button', { name: /zum Wiederholen$/ })).toBeNull()
  })

  it('opens at the boat chapter and only goes back, not past it', async () => {
    let p: Progress = {}
    for (const id of ['1.1', '1.2', '1.3']) p = finishLesson(p, id, monday)
    renderChart(p)
    expect(screen.getByRole('heading', { name: 'Kapitel 2' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Nächstes Kapitel' })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Vorheriges Kapitel' }))
    expect(screen.getByRole('heading', { name: 'Kapitel 1' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nächstes Kapitel' })).toBeInTheDocument()
  })

  it('hides later chapters', () => {
    renderChart({})
    expect(screen.queryByRole('button', { name: 'Nächstes Kapitel' })).toBeNull()
    expect(screen.queryByText('Lektion 2.1')).toBeNull()
  })

  it('says when the route is done', () => {
    let p: Progress = {}
    for (const id of ['1.1', '1.2', '1.3', '2.1']) p = finishLesson(p, id, monday)
    renderChart(p)
    expect(screen.getByText('Alle Lektionen geschafft')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Weiter' })).toBeNull()
  })
})
