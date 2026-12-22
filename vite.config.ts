/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { themeHeadTags } from './src/theme/themeHead.ts'

/** Puts the design tokens and the theme boot script into index.html. */
function themeHead(): Plugin {
  return { name: 'sailingbuddy-theme-head', transformIndexHtml: () => themeHeadTags() }
}

export default defineConfig({
  // Served from https://<user>.github.io/sailingbuddy/
  base: '/sailingbuddy/',
  plugins: [react(), themeHead()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
  },
})
