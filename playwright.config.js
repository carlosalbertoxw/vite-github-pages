import { defineConfig, devices } from '@playwright/test'

// Pruebas E2E sobre el build (dist/), servido como lo hace GitHub Pages.
// Antes hay que construir: npm run build && npm run test:e2e
const puerto = 4601
const base = '/vite-github-pages/'

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${puerto}${base}`,
  },
  webServer: {
    command: `node scripts/servidor-pages.mjs dist ${base} ${puerto}`,
    url: `http://localhost:${puerto}${base}`,
    reuseExistingServer: !process.env.CI,
  },
})
