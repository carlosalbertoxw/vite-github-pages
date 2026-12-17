import { defineConfig } from 'vitest/config'

// Pruebas unitarias. Las E2E (e2e/) las ejecuta Playwright sobre el build.
export default defineConfig({
  test: {
    include: ['src/**/*.test.js', 'plugins/**/*.test.js'],
  },
})
