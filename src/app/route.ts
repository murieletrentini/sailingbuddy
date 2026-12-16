import { useEffect, useState } from 'react'

export type Route =
  | { name: 'chart' }
  | { name: 'lesson'; id: string }
  | { name: 'review' }
  | { name: 'dev' }

/** Hash routes, so reloads and deep links work on GitHub Pages. */
export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, '')
  const lesson = path.match(/^\/lektion\/([\w.]+)$/)
  if (lesson) return { name: 'lesson', id: lesson[1] }
  if (path === '/wiederholen') return { name: 'review' }
  if (path === '/dev') return { name: 'dev' }
  return { name: 'chart' }
}

export const hrefFor = {
  chart: '#/',
  lesson: (id: string) => `#/lektion/${id}`,
  review: '#/wiederholen',
}

export function useRoute(): [Route, (href: string) => void] {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash))
  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  const navigate = (href: string) => {
    window.location.hash = href
    window.scrollTo(0, 0)
  }
  return [route, navigate]
}
