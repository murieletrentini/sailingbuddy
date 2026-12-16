import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Feedback } from './Feedback'

describe('Feedback', () => {
  it('shows a text and an icon, so colour is never the only signal', () => {
    render(<Feedback variant="correct">Richtig</Feedback>)
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('Richtig')
    expect(status.querySelector('svg')).not.toBeNull()
  })

  it('marks the two variants differently', () => {
    render(
      <>
        <Feedback variant="correct">Richtig</Feedback>
        <Feedback variant="tryAgain">Nochmals versuchen</Feedback>
      </>,
    )
    const [correct, tryAgain] = screen.getAllByRole('status')
    expect(correct.dataset.variant).toBe('correct')
    expect(tryAgain.dataset.variant).toBe('tryAgain')
  })
})
