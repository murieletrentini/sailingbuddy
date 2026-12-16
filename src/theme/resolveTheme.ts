export type Theme = 'light' | 'dark'

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark'
}

/** A stored choice wins; without one, the system setting decides. */
export function resolveTheme(stored: string | null, { systemPrefersDark }: { systemPrefersDark: boolean }): Theme {
  if (isTheme(stored)) return stored
  return systemPrefersDark ? 'dark' : 'light'
}

/** Device-storage key for the user's light/dark choice. */
export const THEME_STORAGE_KEY = 'sailingbuddy.theme'
