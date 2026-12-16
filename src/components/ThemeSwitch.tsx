import { useState } from 'react'
import type { DeviceStorage } from '../storage/deviceStorage'
import { isTheme, THEME_STORAGE_KEY, type Theme } from '../theme/resolveTheme'
import styles from './ThemeSwitch.module.css'

interface ThemeSwitchProps {
  storage: DeviceStorage
}

function appliedTheme(): Theme {
  const current = document.documentElement.dataset.theme
  return isTheme(current) ? current : 'light'
}

/** Light/dark switch. Applies the choice to the page and remembers it. */
export function ThemeSwitch({ storage }: ThemeSwitchProps) {
  const [theme, setTheme] = useState<Theme>(appliedTheme)
  const dark = theme === 'dark'

  function toggle() {
    const next: Theme = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    storage.write(THEME_STORAGE_KEY, next)
    setTheme(next)
  }

  return (
    <button type="button" role="switch" aria-checked={dark} className={styles.switch} onClick={toggle}>
      <span className={styles.track} aria-hidden="true">
        <span className={styles.thumb} />
      </span>
      Dunkel
    </button>
  )
}
