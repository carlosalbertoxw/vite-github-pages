import { readFileSync } from 'node:fs'
import { basename, resolve, sep } from 'node:path'

// --- Plugin: partials de HTML -------------------------------------------------
// Sustituye `<!-- include: header -->` por el contenido de partials/header.html.
// Asi la cabecera, el pie y las etiquetas comunes del <head> se escriben una
// sola vez.
//
// Corre con order 'pre', antes del procesado de assets de Vite, para que las rutas
// que vengan dentro del partial tambien reciban el prefijo de `base`.
//
// Ademas sustituye estos marcadores:
// - `{{base}}`: la `base` resuelta. Vite no reescribe los `href` de las etiquetas
//   <a>, y los enlaces relativos se rompen en la 404: GitHub Pages la sirve en la
//   URL pedida (p. ej. /<repo>/blog/post), no en la raiz del sitio.
// - `{{url}}`: URL publica absoluta de la pagina, para la canonica y Open Graph.
//   Usa siempre la base publicada, tambien en desarrollo.
// - `{{anio}}`: ano del build, valor inicial del pie que src/modules/anio.js
//   actualiza en el navegador.
export function partialsHtml({ raiz, sitio, basePublica }) {
  const carpeta = resolve(raiz, 'partials')
  const cache = new Map()
  let base = '/'

  const leer = (nombre) => {
    if (!cache.has(nombre)) {
      cache.set(nombre, readFileSync(resolve(carpeta, `${nombre}.html`), 'utf-8'))
    }
    return cache.get(nombre)
  }

  const urlPublica = (pagina) => `${sitio}${basePublica}${pagina === 'index.html' ? '' : pagina}`

  return {
    name: 'partials-html',

    configResolved(config) {
      base = config.base
    },

    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const paginaActual = basename(ctx.filename)

        return html
          .replace(/<!--\s*include:\s*([\w-]+)\s*-->/g, (_, nombre) =>
            // Marca el enlace de la pagina actual en el menu (estilo + accesibilidad).
            leer(nombre).replaceAll(
              `data-pagina="${paginaActual}"`,
              `data-pagina="${paginaActual}" aria-current="page"`,
            ),
          )
          .replaceAll('{{base}}', base)
          .replaceAll('{{url}}', urlPublica(paginaActual))
          .replaceAll('{{anio}}', String(new Date().getFullYear()))
      },
    },

    // Los partials no forman parte del grafo de modulos, asi que hay que
    // recargar a mano cuando cambian.
    handleHotUpdate({ file, server }) {
      if (resolve(file).startsWith(carpeta + sep)) {
        cache.clear()
        server.ws.send({ type: 'full-reload' })
        return []
      }
    },
  }
}
