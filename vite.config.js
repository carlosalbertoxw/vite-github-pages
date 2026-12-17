import { readdirSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { defineConfig } from 'vite'
import { csp } from './plugins/csp.js'
import { partialsHtml } from './plugins/partials-html.js'

// En GitHub Pages el sitio se publica en <dominio>/<repo>/, asi que los assets
// deben resolverse contra /<repo>/.
// En desarrollo (npm run dev) usamos '/' para que funcione en http://localhost:5173/
const repo = 'vite-github-pages'

// Dominio publico del sitio, para la URL canonica y Open Graph. La cuenta usa un
// dominio propio, asi que <usuario>.github.io redirige aqui. Sin dominio propio
// seria https://<usuario>.github.io
const sitio = 'https://carlosalbertoxw.com'

const raiz = import.meta.dirname

// --- Entradas del sitio (MPA) -------------------------------------------------
// Cada .html de la raiz es una pagina independiente que Vite compila por su cuenta.
// Al ser paginas reales, GitHub Pages puede servir /servicios.html sin ningun truco.
// Añadir una pagina = crear el .html; no hay que tocar esta config.
const paginas = Object.fromEntries(
  readdirSync(raiz)
    .filter((archivo) => archivo.endsWith('.html'))
    .map((archivo) => [basename(archivo, '.html'), resolve(raiz, archivo)]),
)

export default defineConfig(({ command }) => ({
  base: command === 'build' ? `/${repo}/` : '/',
  plugins: [partialsHtml({ raiz, sitio, basePublica: `/${repo}/` }), csp()],
  build: {
    rolldownOptions: { input: paginas },
  },
}))
