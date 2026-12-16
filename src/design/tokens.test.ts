import { describe, expect, it } from 'vitest'
import { colorTokens, tokensCss } from './tokens'

describe('design tokens', () => {
  it('contain every colour from the branding guide with light and dark values', () => {
    expect(colorTokens.map((t) => [t.name, t.light, t.dark])).toEqual([
      ['Sea', '#0B4F8A', '#5AA9E6'],
      ['Sea soft', '#DCEBF8', '#17304A'],
      ['Sail', '#F28C28', '#F5A54F'],
      ['Sail soft', '#FDEBD6', '#4A3218'],
      ['Background', '#F4F8FB', '#0E1620'],
      ['Surface', '#FFFFFF', '#16212E'],
      ['Ink', '#14212E', '#EAF1F7'],
      ['Correct', '#1F9D55', '#4CC380'],
      ['Try again', '#C27803', '#E5A93F'],
    ])
  })

  it('emit the dark values for the dark theme', () => {
    const css = tokensCss()
    const dark = css.slice(css.indexOf('[data-theme="dark"]'))
    expect(dark).toContain('--color-sea: #5AA9E6')
    expect(dark).toContain('color-scheme: dark')
  })
})
