import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'

export default defineConfig([
  globalIgnores(['dist/', 'test-results/', 'playwright-report/']),
  js.configs.recommended,
  // Codigo que corre en el navegador.
  { files: ['src/**/*.js'], languageOptions: { globals: globals.browser } },
  // Configuracion, plugins, scripts y pruebas E2E: corren en Node.
  {
    files: ['*.config.js', 'plugins/**/*.js', 'scripts/**/*.mjs', 'e2e/**/*.js'],
    languageOptions: { globals: globals.node },
  },
])
