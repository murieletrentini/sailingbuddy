import type { BuoyState } from '../progress/progress'

/** Functional glyph per Boje state; each state differs in shape, not only colour. */
export function BuoyIcon({ state }: { state: BuoyState }) {
  const common = { viewBox: '0 0 40 40', 'aria-hidden': true as const, width: 40, height: 40 }
  switch (state) {
    case 'locked':
      return (
        <svg {...common}>
          <circle cx="20" cy="20" r="11" fill="var(--color-surface)" stroke="var(--color-ink)" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="3 3" />
          <rect x="15.5" y="19" width="9" height="7" rx="1.5" fill="var(--color-ink)" fillOpacity="0.45" />
          <path d="M17.5 19v-2.5a2.5 2.5 0 0 1 5 0V19" fill="none" stroke="var(--color-ink)" strokeOpacity="0.45" strokeWidth="1.8" />
        </svg>
      )
    case 'open':
      return (
        <svg {...common}>
          <circle cx="20" cy="20" r="12" fill="var(--color-surface)" stroke="var(--color-sea)" strokeWidth="3" />
          <circle cx="20" cy="20" r="4" fill="var(--color-sea)" />
        </svg>
      )
    case 'finished':
      return (
        <svg {...common}>
          <circle cx="20" cy="20" r="12" fill="var(--color-correct)" />
          <path d="m14.5 20.5 4 4 7-8" fill="none" stroke="var(--color-surface)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'due':
      return (
        <svg {...common}>
          <circle cx="20" cy="20" r="12" fill="var(--color-surface)" stroke="var(--color-try-again)" strokeWidth="3.5" />
          <path d="M26 20a6 6 0 1 1-1.8-4.3" fill="none" stroke="var(--color-try-again)" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M25.5 12.5v4h-4" fill="none" stroke="var(--color-try-again)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'sicher':
      return (
        <svg {...common}>
          <path d="M20 2 9 7m11-5 11 5M20 2v3" stroke="var(--color-sail)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="20" cy="9" r="3.5" fill="var(--color-sail)" />
          <path d="M16.5 12.5h7l1.5 9h-10z" fill="var(--color-surface)" stroke="var(--color-correct)" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="20" cy="27" r="9" fill="var(--color-correct)" />
          <path d="m15.5 27.5 3 3 6-6.5" fill="none" stroke="var(--color-surface)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
  }
}

/** The learner's boat, Sail orange, side view. */
export function BoatIcon() {
  return (
    <svg viewBox="0 0 40 40" width="44" height="44" aria-hidden="true">
      <path d="M21 5v22h12z" fill="var(--color-surface)" stroke="var(--color-sail)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M19 9v18H10z" fill="var(--color-surface)" stroke="var(--color-sail)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M6 29h28l-5 6H11z" fill="var(--color-sail)" stroke="var(--color-sail)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}
