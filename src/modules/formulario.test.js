import { describe, expect, it } from 'vitest'
import { esCampoValido, esEmailValido, primerNombre } from './formulario.js'

describe('esEmailValido', () => {
  it.each(['ana@ejemplo.com', 'ana.lopez+demo@correo.ejemplo.es'])('acepta %s', (correo) => {
    expect(esEmailValido(correo)).toBe(true)
  })

  it.each(['', 'ana', 'ana@', 'ana@ejemplo', 'ana@ejemplo.c', 'ana lopez@ejemplo.com'])(
    'rechaza "%s"',
    (correo) => {
      expect(esEmailValido(correo)).toBe(false)
    },
  )
})

describe('primerNombre', () => {
  it('devuelve la primera palabra aunque haya espacios alrededor', () => {
    expect(primerNombre('  Ana   López ')).toBe('Ana')
  })

  it('devuelve el nombre si solo hay uno', () => {
    expect(primerNombre('Ana')).toBe('Ana')
  })
})

describe('esCampoValido', () => {
  it('exige que la casilla este marcada', () => {
    expect(
      esCampoValido({ name: 'privacidad', type: 'checkbox', value: 'on', checked: false }),
    ).toBe(false)
    expect(
      esCampoValido({ name: 'privacidad', type: 'checkbox', value: 'on', checked: true }),
    ).toBe(true)
  })

  it('valida el formato del correo ignorando los espacios', () => {
    expect(esCampoValido({ name: 'email', type: 'email', value: ' ana@ejemplo.com ' })).toBe(true)
    expect(esCampoValido({ name: 'email', type: 'email', value: 'ana@' })).toBe(false)
  })

  it('no admite campos de texto en blanco', () => {
    expect(esCampoValido({ name: 'nombre', type: 'text', value: '   ' })).toBe(false)
    expect(esCampoValido({ name: 'mensaje', type: 'textarea', value: 'Medir entregas' })).toBe(true)
  })
})
