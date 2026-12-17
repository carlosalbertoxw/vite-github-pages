import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { partialsHtml } from './partials-html.js'

// Usa los partials reales del proyecto, con la base de produccion.
const raiz = resolve(import.meta.dirname, '..')

function transformar(html, pagina) {
  const plugin = partialsHtml({ raiz, sitio: 'https://ejemplo.com', basePublica: '/repo/' })
  plugin.configResolved({ base: '/repo/' })
  return plugin.transformIndexHtml.handler(html, { filename: resolve(raiz, pagina) })
}

describe('partialsHtml', () => {
  it('incluye el partial y antepone la base a los enlaces', () => {
    const html = transformar('<body><!-- include: header --></body>', 'precios.html')

    expect(html).toContain('<header class="cabecera">')
    expect(html).not.toContain('include:')
    expect(html).not.toContain('{{base}}')
    expect(html).toContain('href="/repo/servicios.html"')
  })

  it('marca como actual solo el enlace de la pagina en curso', () => {
    const html = transformar('<!-- include: header -->', 'precios.html')

    expect(html).toContain('data-pagina="precios.html" aria-current="page"')
    expect(html.match(/aria-current="page"/g)).toHaveLength(1)
  })

  it('compone la URL publica de cada pagina', () => {
    expect(transformar('{{url}}', 'casos.html')).toBe('https://ejemplo.com/repo/casos.html')
    expect(transformar('{{url}}', 'index.html')).toBe('https://ejemplo.com/repo/')
  })

  it('escribe el ano del build', () => {
    expect(transformar('{{anio}}', 'index.html')).toBe(String(new Date().getFullYear()))
  })
})
