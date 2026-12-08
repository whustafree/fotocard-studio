import { describe, expect, it } from 'vitest'
import { apply } from '../../src/core/geometry/affine'
import {
  defaultDuplexMode,
  linearPart,
  mirrorSheet,
} from '../../src/core/registration/duplex'

describe('modo dúplex', () => {
  it('borde largo espeja horizontalmente', () => {
    expect(defaultDuplexMode('long')).toEqual({
      refeedEdge: 'long',
      mirrorH: true,
      mirrorV: false,
    })
  })

  it('borde corto espeja verticalmente', () => {
    expect(defaultDuplexMode('short')).toEqual({
      refeedEdge: 'short',
      mirrorH: false,
      mirrorV: true,
    })
  })

  it('sin re-alimentación no espeja', () => {
    expect(defaultDuplexMode('none')).toEqual({
      refeedEdge: 'none',
      mirrorH: false,
      mirrorV: false,
    })
  })

  it('expone la parte lineal del espejo', () => {
    expect(linearPart(defaultDuplexMode('long'))).toEqual({ sx: -1, sy: 1 })
    expect(linearPart(defaultDuplexMode('short'))).toEqual({ sx: 1, sy: -1 })
    expect(linearPart(defaultDuplexMode('none'))).toEqual({ sx: 1, sy: 1 })
  })

  it('espeja la hoja respecto a su centro', () => {
    const m = mirrorSheet(defaultDuplexMode('long'), { width: 210, height: 297 })
    expect(apply(m, { x: 30, y: 40 })).toEqual({ x: 180, y: 40 })
  })
})
