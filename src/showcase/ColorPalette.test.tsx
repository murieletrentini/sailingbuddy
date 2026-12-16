import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ColorPalette } from './ColorPalette'

describe('ColorPalette', () => {
  it('lists every design token colour with its name and both hex codes', () => {
    render(<ColorPalette />)
    const items = screen.getAllByRole('listitem')
    expect(items.map((item) => within(item).getByRole('heading').textContent)).toEqual([
      'Sea',
      'Sea soft',
      'Sail',
      'Sail soft',
      'Background',
      'Surface',
      'Ink',
      'Correct',
      'Try again',
    ])
    expect(items[0]).toHaveTextContent('#0B4F8A')
    expect(items[0]).toHaveTextContent('#5AA9E6')
  })
})
