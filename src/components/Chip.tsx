import type { ReactNode } from 'react'
import styles from './Chip.module.css'

/** Small label, e.g. a tag on a card. */
export function Chip({ children }: { children: ReactNode }) {
  return <span className={styles.chip}>{children}</span>
}
