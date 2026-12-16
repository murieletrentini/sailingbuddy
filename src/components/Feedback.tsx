import type { ReactNode } from 'react'
import styles from './Feedback.module.css'

export type FeedbackVariant = 'correct' | 'tryAgain'

interface FeedbackProps {
  variant: FeedbackVariant
  children: ReactNode
}

/** Answer feedback. Colour is paired with an icon and text, never alone. */
export function Feedback({ variant, children }: FeedbackProps) {
  return (
    <div role="status" className={styles.feedback} data-variant={variant}>
      {variant === 'correct' ? <CheckIcon /> : <RetryIcon />}
      <span className={styles.text}>{children}</span>
    </div>
  )
}

function CheckIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="m7.5 12.5 3 3 6-6.5" />
    </svg>
  )
}

function RetryIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 12a8 8 0 1 1-2.34-5.66" />
      <path d="M20 4v5h-5" />
    </svg>
  )
}
