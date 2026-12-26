import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Lesson } from '../content/course'
import { startRun, type QuestionRun } from '../progress/run'
import { LessonRun } from './LessonRun'

const lesson: Lesson = {
  id: '9.1',
  title: 'Testlektion',
  steps: [
    { id: 's1', text: 'Schritt zu Fakt eins', factIds: ['f.1'] },
    { id: 's2', text: 'Schritt zu Fakt zwei', factIds: ['f.2'] },
  ],
  questions: [
    {
      id: 'two',
      text: 'Zwei sind richtig?',
      answers: [
        { text: 'Erste', right: true, factIds: ['f.1'] },
        { text: 'Zweite', right: true, factIds: ['f.2'] },
        { text: 'Dritte', right: false, factIds: ['f.1'] },
      ],
    },
    {
      id: 'one',
      text: 'Eine ist richtig?',
      answers: [
        { text: 'Rot', right: false, factIds: ['f.1'] },
        { text: 'Blau', right: true, factIds: ['f.1'] },
        { text: 'Grün', right: false, factIds: ['f.1'] },
      ],
    },
  ],
}

/** Past the Schritte, so the run begins with its Fragen. */
const atQuestions: QuestionRun = { ...startRun(lesson), step: lesson.steps?.length }

function start({ review = false, initial = atQuestions } = {}) {
  const onSave = vi.fn()
  const onAnswered = vi.fn()
  const onDone = vi.fn()
  const onFinished = vi.fn()
  render(<LessonRun lesson={lesson} heading="Testlektion" initial={initial} review={review} endTitle="Lektion geschafft" onAnswered={onAnswered} onSave={onSave} onFinished={onFinished} onDone={onDone} onClose={() => {}} />)
  const user = userEvent.setup()
  return {
    onSave,
    onAnswered,
    onDone,
    onFinished,
    tick: (name: string) => user.click(screen.getByRole('checkbox', { name })),
    press: (name: string) => user.click(screen.getByRole('button', { name })),
    user,
  }
}

const heading = () => screen.getByRole('heading', { level: 1 }).textContent
/** What the feedback says under one answer. */
const verdict = (name: string) => within(screen.getByRole('checkbox', { name }).closest('li')!).getByText(/^(Richtig|Falsch)/).textContent

describe('answering a Frage', () => {
  it('lets the learner tick and untick several answers before checking', async () => {
    const { tick, press } = start()
    expect(screen.getByText('Mehrere Antworten können richtig sein.')).toBeVisible()
    await tick('Erste')
    await tick('Dritte')
    await tick('Dritte')
    await tick('Zweite')
    expect(screen.queryByRole('status')).toBeNull()
    await press('Antwort prüfen')
    expect(screen.getByRole('status')).toHaveTextContent('Richtig')
    expect(screen.getByRole('checkbox', { name: 'Erste' })).toBeDisabled()
  })

  it('can be done with the keyboard', async () => {
    const { user } = start()
    screen.getByRole('checkbox', { name: 'Erste' }).focus()
    await user.keyboard(' ')
    await user.tab()
    await user.keyboard(' ')
    await user.tab()
    await user.tab()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('status')).toHaveTextContent('Richtig')
    await user.keyboard('{Enter}')
    expect(heading()).toBe('Eine ist richtig?')
  })

  it('says for every answer whether it is true and how the learner judged it', async () => {
    const { tick, press } = start()
    await tick('Erste')
    await tick('Dritte')
    await press('Antwort prüfen')
    expect(verdict('Erste')).toBe('Richtig – gut erkannt')
    expect(verdict('Zweite')).toBe('Richtig – hast du übersehen')
    expect(verdict('Dritte')).toBe('Falsch – gehört nicht angekreuzt')
    expect(screen.getByRole('status')).toHaveTextContent(/Nochmals versuchen/)
  })

  it('confirms a wrong answer that was left empty', async () => {
    const { tick, press } = start()
    await tick('Erste')
    await press('Antwort prüfen')
    expect(verdict('Dritte')).toBe('Falsch – gut erkannt')
  })

  it('allows a blank answer and does not praise it', async () => {
    const { press, onSave } = start()
    await press('Antwort prüfen')
    expect(verdict('Erste')).toBe('Richtig – hast du übersehen')
    expect(verdict('Dritte')).toBe('Falsch')
    expect(onSave.mock.lastCall![0]).toMatchObject({ points: { two: 0 } })
  })

  it('brings a partly right Frage back with empty ticks until it is fully right', async () => {
    const { tick, press } = start()
    await tick('Erste')
    await press('Antwort prüfen')
    await press('Weiter')
    await tick('Blau')
    await press('Antwort prüfen')
    await press('Weiter')
    for (const missed of [1, 2]) {
      expect(heading(), `return ${missed}`).toBe('Zwei sind richtig?')
      for (const box of screen.getAllByRole('checkbox')) expect(box).not.toBeChecked()
      await tick('Erste')
      if (missed === 2) await tick('Zweite')
      await press('Antwort prüfen')
      await press('Weiter')
    }
    expect(heading()).toBe('Lektion geschafft')
  })

  it('reports every attempt, and which one was the first', async () => {
    const { tick, press, onAnswered } = start()
    const attempts = () => onAnswered.mock.calls.map(([question, judgement, first]) => [question.id, judgement.misjudged, first])
    await tick('Erste')
    await press('Antwort prüfen')
    expect(attempts()).toEqual([['two', ['f.2'], true]])
    await press('Weiter')
    await tick('Blau')
    await press('Antwort prüfen')
    await press('Weiter')
    await tick('Zweite')
    await press('Antwort prüfen')
    expect(attempts()).toEqual([
      ['two', ['f.2'], true],
      ['one', [], true],
      ['two', ['f.1'], false],
    ])
  })

  it('shows the Schritt of the misjudged Fakt first in a Wiederholung', async () => {
    const { tick, press } = start({ review: true })
    await tick('Erste')
    await press('Antwort prüfen')
    await press('Weiter')
    expect(screen.getByText('Schritt zu Fakt zwei')).toBeVisible()
    await press('Weiter')
    expect(heading()).toBe('Eine ist richtig?')
  })
})

describe('the Schritte', () => {
  it('save the place each time one is passed', async () => {
    const { press, onSave } = start({ initial: startRun(lesson) })
    expect(onSave).not.toHaveBeenCalled()
    await press('Weiter')
    expect(onSave.mock.lastCall![0]).toMatchObject({ step: 1, queue: ['two', 'one'] })
    await press('Weiter')
    expect(onSave.mock.lastCall![0]).toMatchObject({ step: 2, queue: ['two', 'one'] })
    expect(heading()).toBe('Zwei sind richtig?')
  })
})

describe('the end of a run', () => {
  it('shows the points of the first attempts, then finishes', async () => {
    const { tick, press, onDone, onFinished } = start()
    await tick('Erste')
    await press('Antwort prüfen')
    await press('Weiter')
    await tick('Blau')
    await press('Antwort prüfen')
    await press('Weiter')
    await tick('Erste')
    await tick('Zweite')
    await press('Antwort prüfen')
    await press('Weiter')
    expect(screen.getByText('5 von 6 Punkten beim ersten Versuch')).toBeVisible()
    // Recorded already, so closing the app on this screen loses nothing
    expect(onFinished).toHaveBeenCalledOnce()
    expect(onFinished.mock.lastCall![0]).toMatchObject({ queue: [] })
    expect(onDone).not.toHaveBeenCalled()
    await press('Weiter')
    expect(onDone).toHaveBeenCalledOnce()
    expect(onFinished).toHaveBeenCalledOnce()
  })

  it('comes back when the app was closed after the last answer, and is recorded then', async () => {
    const { press, onFinished } = start({ initial: { ...startRun(lesson), step: 2, queue: [], answered: 2, points: { one: 3, two: 3 } } })
    expect(heading()).toBe('Lektion geschafft')
    expect(screen.getByText('6 von 6 Punkten beim ersten Versuch')).toBeVisible()
    await press('Weiter')
    expect(onFinished).toHaveBeenCalledOnce()
  })

  it('leaves out the points of a run finished before they were counted', () => {
    start({ initial: { lessonId: '9.1', queue: [], answered: 2 } })
    expect(heading()).toBe('Lektion geschafft')
    expect(screen.queryByText(/Punkten/)).toBeNull()
  })
})
