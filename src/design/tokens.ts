/**
 * Design tokens: the single source for colours, type, spacing and radii
 * (values from docs/branding.md). Components and the showcase read only
 * from here, via the CSS variables that tokensCss() emits.
 */

export interface ColorToken {
  /** CSS variable suffix: --color-<id> */
  id: string
  name: string
  light: string
  dark: string
  use: string
}

export const colorTokens: readonly ColorToken[] = [
  { id: 'sea', name: 'Sea', light: '#0B4F8A', dark: '#5AA9E6', use: 'Primary actions, links, headers' },
  { id: 'sea-soft', name: 'Sea soft', light: '#DCEBF8', dark: '#17304A', use: 'Tints, chips, selected states' },
  { id: 'sail', name: 'Sail', light: '#F28C28', dark: '#F5A54F', use: 'Highlights, the boat you are asked about' },
  { id: 'sail-soft', name: 'Sail soft', light: '#FDEBD6', dark: '#4A3218', use: 'Tints' },
  { id: 'background', name: 'Background', light: '#F4F8FB', dark: '#0E1620', use: 'App background' },
  { id: 'surface', name: 'Surface', light: '#FFFFFF', dark: '#16212E', use: 'Cards' },
  { id: 'ink', name: 'Ink', light: '#14212E', dark: '#EAF1F7', use: 'Text' },
  { id: 'correct', name: 'Correct', light: '#1F9D55', dark: '#4CC380', use: 'Right answer' },
  { id: 'try-again', name: 'Try again', light: '#C27803', dark: '#E5A93F', use: 'Wrong answer. No red.' },
]

export const fontFamily = "'Nunito', system-ui, sans-serif"

/** Font sizes in rem; body never below 1rem (16px). */
export const fontSizes = { body: 1, small: 0.875, h3: 1.25, h2: 1.5, h1: 2, display: 2.5 } as const

export const space = { xs: 0.25, s: 0.5, m: 1, l: 1.5, xl: 2.5 } as const

export const radius = { s: 0.5, m: 1, pill: 999 } as const

export const cssVar = (id: string) => `var(--color-${id})`

function block(selector: string, lines: string[]) {
  return `${selector} {\n${lines.map((l) => `  ${l};`).join('\n')}\n}`
}

const rem = (group: string, values: Record<string, number>, unit = 'rem') =>
  Object.entries(values).map(([k, v]) => `--${group}-${k}: ${v}${unit}`)

/** CSS custom properties for both themes, keyed on <html data-theme>. */
export function tokensCss(): string {
  const shared = [
    `--font-family: ${fontFamily}`,
    ...rem('font-size', fontSizes),
    ...rem('space', space),
    ...Object.entries(radius).map(([k, v]) => `--radius-${k}: ${k === 'pill' ? `${v}px` : `${v}rem`}`),
  ]
  const colors = (mode: 'light' | 'dark') => colorTokens.map((t) => `--color-${t.id}: ${t[mode]}`)

  return [
    block(':root', [...shared, ...colors('light'), 'color-scheme: light']),
    block(':root[data-theme="dark"]', [...colors('dark'), 'color-scheme: dark']),
  ].join('\n')
}
