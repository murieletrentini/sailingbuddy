import { tokensCss } from '../design/tokens.ts'
import { THEME_STORAGE_KEY } from './resolveTheme.ts'

/**
 * Inline script for <head>: sets <html data-theme> before the first paint,
 * so the wrong mode never flashes. Mirrors resolveTheme() (stored choice
 * wins, else the system setting); the E2E tests cover both together.
 */
export function themeBootScript(): string {
  const key = JSON.stringify(THEME_STORAGE_KEY)
  return `(function(){var s=null;try{s=localStorage.getItem(${key})}catch(e){}var t=s==='light'||s==='dark'?s:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t})()`
}

/** Tags injected into index.html by the Vite config. */
export function themeHeadTags() {
  return [
    { tag: 'style', children: tokensCss(), injectTo: 'head-prepend' as const },
    { tag: 'script', children: themeBootScript(), injectTo: 'head-prepend' as const },
  ]
}
