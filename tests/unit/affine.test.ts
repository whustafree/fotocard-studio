import { describe, expect, it } from 'vitest'
import {
  apply,
  compose,
  identity,
  invert,
  mirror,
  scale,
  translate,
} from '../../src/core/geometry/affine'

describe('geometría afín', () => {
  it('la identidad no mueve puntos', () => {
    expect(apply(identity, { x: 3, y: 4 })).toEqual({ x: 3, y: 4 })
  })

  it('compone traslación y escala en orden correcto', () => {
    // La última transformación de compose se aplica primero: escala y luego traslada
    const m = compose(translate(10, 20), scale(2, 3))
    expect(apply(m, { x: 1, y: 1 })).toEqual({ x: 12, y: 23 })
  })

  it('invierte una transformación afín', () => {
    const m = compose(translate(5, -3), scale(-1, 2))
    const inv = invert(m)
    const p = apply(inv, apply(m, { x: 7, y: 9 }))
    expect(p.x).toBeCloseTo(7, 10)
    expect(p.y).toBeCloseTo(9, 10)
  })

  it('espeja respecto al centro de una hoja', () => {
    const m = mirror({ width: 210, height: 297 }, { horizontal: true, vertical: false })
    expect(apply(m, { x: 10, y: 10 })).toEqual({ x: 200, y: 10 })
  })
})
