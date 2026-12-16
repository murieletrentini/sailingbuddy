import styles from './Wordmark.module.css'

/** The «Sailingbuddy» wordmark: one word, mixed case, Nunito. */
export function Wordmark({ as: Tag = 'span' }: { as?: 'span' | 'h1' }) {
  return <Tag className={styles.wordmark}>Sailingbuddy</Tag>
}
