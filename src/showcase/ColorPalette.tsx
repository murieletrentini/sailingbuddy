import { colorTokens, cssVar } from '../design/tokens'
import styles from './ColorPalette.module.css'

/** Every colour token as a swatch with its name and current hex code. */
export function ColorPalette() {
  return (
    <ul className={styles.palette}>
      {colorTokens.map((token) => (
        <li key={token.id}>
          <div className={styles.swatch} style={{ background: cssVar(token.id) }} />
          <h3 className={styles.name}>{token.name}</h3>
          <p className={styles.hex}>
            <span className={styles.light}>{token.light}</span>
            <span className={styles.dark}>{token.dark}</span>
          </p>
        </li>
      ))}
    </ul>
  )
}
