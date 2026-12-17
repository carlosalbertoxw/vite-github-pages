import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { csp, hashDeScript, politicaPara } from './csp.js'

const codigo = "document.documentElement.classList.add('js')"
const hashEsperado = `'sha256-${createHash('sha256').update(codigo).digest('base64')}'`

describe('csp', () => {
  it('permite cada script en linea por su hash', () => {
    const politica = politicaPara(`<script>${codigo}</script>`)

    expect(hashDeScript(codigo)).toBe(hashEsperado)
    expect(politica).toContain(`script-src 'self' ${hashEsperado}`)
  })

  it('reconoce el script en linea con atributos, mayusculas o espacios en el cierre', () => {
    for (const html of [
      `<SCRIPT>${codigo}</SCRIPT>`,
      `<script type="module">${codigo}</script >`,
      `<script>${codigo}</script\n  data-x>`,
    ]) {
      expect(politicaPara(html)).toContain(hashEsperado)
    }
  })

  it('no repite el hash de un script que aparece dos veces', () => {
    const politica = politicaPara(`<script>${codigo}</script><script>${codigo}</script>`)

    expect(politica.split(hashEsperado)).toHaveLength(2)
  })

  it('no permite scripts en linea si no los hay', () => {
    const politica = politicaPara('<script type="module" src="/main.js"></script>')

    expect(politica).toMatch(/script-src 'self'$/)
    expect(politica).not.toContain('unsafe-inline')
  })

  it('coloca el <meta> justo despues del charset y solo al construir', () => {
    const plugin = csp()
    const html = plugin.transformIndexHtml.handler(
      `<head><meta charset="UTF-8" /><script>${codigo}</script></head>`,
    )

    expect(plugin.apply).toBe('build')
    expect(html).toMatch(/<meta charset="UTF-8" \/>\s*<meta http-equiv="Content-Security-Policy"/)
  })
})
