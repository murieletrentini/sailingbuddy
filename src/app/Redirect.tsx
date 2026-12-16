import { useEffect } from 'react'

/** Navigates to `href` after render (e.g. a locked lesson's URL → the chart). */
export function Redirect({ href, navigate }: { href: string; navigate(href: string): void }) {
  useEffect(() => navigate(href), [href, navigate])
  return null
}
