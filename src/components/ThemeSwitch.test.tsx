import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { createDeviceStorage } from '../storage/deviceStorage'
import { THEME_STORAGE_KEY } from '../theme/resolveTheme'
import { ThemeSwitch } from './ThemeSwitch'

describe('ThemeSwitch', () => {
  beforeEach(() => {
    document.documentElement.dataset.theme = 'light'
  })

  it('switches to dark, applies it to the page and remembers it', async () => {
    const storage = createDeviceStorage(localStorage)
    render(<ThemeSwitch storage={storage} />)

    const toggle = screen.getByRole('switch', { name: 'Dunkel' })
    expect(toggle).not.toBeChecked()

    await userEvent.click(toggle)

    expect(toggle).toBeChecked()
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(storage.read(THEME_STORAGE_KEY)).toBe('dark')
  })

  it('starts from the theme already applied to the page', () => {
    document.documentElement.dataset.theme = 'dark'
    render(<ThemeSwitch storage={createDeviceStorage(localStorage)} />)
    expect(screen.getByRole('switch', { name: 'Dunkel' })).toBeChecked()
  })
})
