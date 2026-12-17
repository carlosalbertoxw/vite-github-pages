// Validacion del formulario de contacto.
//
// GitHub Pages es hosting estatico: no hay backend que reciba el envio. Este
// modulo valida en el navegador y confirma en pantalla, a modo de demostración.
// Para recibir los mensajes de verdad, pon un `action` a un servicio externo
// (Formspree, Basin, Getform...) y añade su dominio a form-action en la CSP
// (plugins/csp.js). Luego borra el `evento.preventDefault()` de abajo y el
// console.info, que muestra datos personales.

const MENSAJES = {
  nombre: 'Escribe tu nombre.',
  email: 'Escribe un correo válido.',
  mensaje: 'Cuéntanos brevemente qué quieres medir.',
  privacidad: 'Necesitamos tu consentimiento para responderte.',
}

export const esEmailValido = (valor) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor)

// Primera palabra del nombre, para el saludo: '  Ana López' -> 'Ana'.
export const primerNombre = (nombre) => String(nombre).trim().split(/\s+/)[0]

// Reglas de cada campo, sin tocar el DOM: la casilla debe estar marcada, el
// correo tener formato valido y el resto no puede quedar en blanco.
export function esCampoValido({ name, type, value, checked }) {
  if (type === 'checkbox') return checked
  if (name === 'email') return esEmailValido(value.trim())
  return value.trim().length > 0
}

export function iniciarFormulario() {
  const formulario = document.querySelector('[data-formulario]')
  if (!formulario) return

  const aviso = formulario.querySelector('[data-aviso]')

  const mostrarError = (campo, texto) => {
    const hueco = formulario.querySelector(`[data-error-de="${campo.name}"]`)
    if (hueco) hueco.textContent = texto
    campo.setAttribute('aria-invalid', String(Boolean(texto)))
  }

  const validar = (campo) => {
    if (!(campo.name in MENSAJES)) return true

    const valido = esCampoValido(campo)
    mostrarError(campo, valido ? '' : MENSAJES[campo.name])
    return valido
  }

  // Revalidar en cuanto el usuario corrige, no antes: menos ruido mientras escribe.
  formulario.addEventListener('blur', (evento) => validar(evento.target), true)
  formulario.addEventListener('input', (evento) => {
    if (evento.target.getAttribute('aria-invalid') === 'true') validar(evento.target)
  })

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault() // <- quitar si se conecta a un servicio real

    const campos = [...formulario.elements].filter((campo) => campo.name in MENSAJES)
    const errores = campos.filter((campo) => !validar(campo))

    if (errores.length > 0) {
      aviso.textContent = ''
      errores[0].focus()
      return
    }

    const datos = Object.fromEntries(new FormData(formulario))
    console.info('Datos del formulario (demo, no se envían):', datos)

    aviso.textContent = `Gracias, ${primerNombre(datos.nombre)}. Es una demo, así que el mensaje no se ha enviado a ningún sitio.`
    formulario.reset()
  })
}
