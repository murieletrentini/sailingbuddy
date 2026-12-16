import { describe, expect, it } from 'vitest'
import { resolveTheme } from './resolveTheme'

describe('resolveTheme', () => {
  it('follows the system when nothing is stored', () => {
    expect(resolveTheme(null, { systemPrefersDark: true })).toBe('dark')
    expect(resolveTheme(null, { systemPrefersDark: false })).toBe('light')
  })

  it('uses the stored choice even if the system says otherwise', () => {
    expect(resolveTheme('light', { systemPrefersDark: true })).toBe('light')
    expect(resolveTheme('dark', { systemPrefersDark: false })).toBe('dark')
  })

  it('ignores an unknown stored value and follows the system', () => {
    expect(resolveTheme('purple', { systemPrefersDark: true })).toBe('dark')
  })
})
