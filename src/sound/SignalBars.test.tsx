import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DREI_LANGE_TOENE } from './signal'
import { SignalBars } from './SignalBars'
import type { SignalPlayer } from './player'

const fakePlayer = () => ({ play: vi.fn(), stop: vi.fn() }) satisfies SignalPlayer

describe('a Schallzeichen on screen', () => {
  it('names the signal and plays it only on a tap', async () => {
    const player = fakePlayer()
    render(<SignalBars signal={DREI_LANGE_TOENE} player={player} />)
    expect(screen.getByRole('img', { name: 'Schallzeichen: drei lange Töne' })).toBeInTheDocument()
    expect(player.play).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Ton abspielen' }))
    expect(player.play).toHaveBeenCalledExactlyOnceWith(DREI_LANGE_TOENE)
  })

  it('stops when the screen is left', () => {
    const player = fakePlayer()
    render(<SignalBars signal={DREI_LANGE_TOENE} player={player} />).unmount()
    expect(player.stop).toHaveBeenCalled()
  })

  it('shows no button on a device that cannot play sound', () => {
    render(<SignalBars signal={DREI_LANGE_TOENE} player={null} />)
    expect(screen.getByText('drei lange Töne')).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
  })
})
