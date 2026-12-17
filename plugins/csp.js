import { createHash } from 'node:crypto'

// --- Plugin: Content Security Policy -----------------------------------------
// GitHub Pages no permite cabeceras HTTP, asi que la CSP va en un <meta> justo
// despues del charset, antes de cualquier script. Solo se aplica al construir:
// el servidor de desarrollo de Vite inyecta scripts y estilos en linea.
//
// Los scripts en linea (el que pone la clase .js) se permiten por su hash, que
// se calcula aqui sobre el HTML final. frame-ancestors no funciona desde un
// <meta>, por eso no aparece.
const DIRECTIVAS = [
  "default-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "style-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
]

export const hashDeScript = (contenido) =>
  `'sha256-${createHash('sha256').update(contenido).digest('base64')}'`

// Cualquier <script>, en mayusculas o minusculas, con atributos y con espacios
// en la etiqueta de cierre (</script >). Los que llevan src no son en linea.
const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script\b[^>]*>/gi

export function politicaPara(html) {
  const enLinea = [...html.matchAll(SCRIPT)].filter(
    ([, atributos]) => !/\bsrc\s*=/i.test(atributos),
  )
  const hashes = new Set(enLinea.map(([, , codigo]) => hashDeScript(codigo)))
  return [...DIRECTIVAS, ["script-src 'self'", ...hashes].join(' ')].join('; ')
}

export function csp() {
  return {
    name: 'csp',
    apply: 'build',

    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const meta = `<meta http-equiv="Content-Security-Policy" content="${politicaPara(html)}" />`
        return html.replace(/(<meta charset="[^"]*"\s*\/?>)/i, `$1\n    ${meta}`)
      },
    },
  }
}
