import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { ResumeDialog } from './ResumeDialog'

// jsdom may lack modal dialogs; focus, Escape and the backdrop are covered by the browser tests
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true
  }
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false
  }
})

function open() {
  const onContinue = vi.fn()
  const onRestart = vi.fn()
  const onClose = vi.fn()
  render(<ResumeDialog title="Testlektion" position="Schritt 4 von 7" onContinue={onContinue} onRestart={onRestart} onClose={onClose} />)
  return { onContinue, onRestart, onClose, press: (name: string) => userEvent.click(screen.getByRole('button', { name })) }
}

describe('the popup of a half-finished Lektion', () => {
  it('names the Lektion and where the learner stopped', () => {
    open()
    expect(screen.getByRole('dialog', { name: 'Testlektion' })).toBeVisible()
    expect(screen.getByText('Du warst bei Schritt 4 von 7.')).toBeVisible()
  })

  it.each([
    ['Weiterfahren', 'onContinue'],
    ['Von vorne beginnen', 'onRestart'],
    ['Zur Seekarte', 'onClose'],
  ] as const)('«%s» does only its own thing', async (name, called) => {
    const { press, ...handlers } = open()
    await press(name)
    for (const [key, handler] of Object.entries(handlers)) expect(handler, key).toHaveBeenCalledTimes(key === called ? 1 : 0)
  })
})
