import { describe, expect, it } from 'vitest'
import { apply } from '../../src/core/geometry/affine'
import {
  backFaceOffset,
  cardFaceTransform,
  printerPointForSheetPoint,
  sheetPointForPrinterPoint,
} from '../../src/core/registration/compensate'
import { defaultDuplexMode } from '../../src/core/registration/duplex'

const A4 = { width: 210, height: 297 }
const EPS = { dx: 0.8, dy: -0.4 }

describe('compensación del reverso', () => {
  it('Caso A: borde largo (espejo horizontal) invierte el signo en x', () => {
    const mode = defaultDuplexMode('long')
    expect(backFaceOffset(mode, EPS)).toEqual({ x: 0.8, y: 0.4 })

    const p = printerPointForSheetPoint({ x: 54, y: 53 }, mode, A4, EPS)
    expect(p.x).toBeCloseTo(156.8, 6)
    expect(p.y).toBeCloseTo(53.4, 6)
  })

  it('Caso B: borde corto (espejo vertical) invierte el signo en y', () => {
    const mode = defaultDuplexMode('short')
    expect(backFaceOffset(mode, EPS)).toEqual({ x: -0.8, y: -0.4 })

    const p = printerPointForSheetPoint({ x: 54, y: 53 }, mode, A4, EPS)
    expect(p.x).toBeCloseTo(53.2, 6)
    expect(p.y).toBeCloseTo(243.6, 6)
  })

  it('Caso C: sin espejo aplica -Δ directamente', () => {
    const mode = defaultDuplexMode('none')
    expect(backFaceOffset(mode, EPS)).toEqual({ x: -0.8, y: 0.4 })

    const p = printerPointForSheetPoint({ x: 54, y: 53 }, mode, A4, EPS)
    expect(p.x).toBeCloseTo(53.2, 6)
    expect(p.y).toBeCloseTo(53.4, 6)
  })

  it('propiedad: el punto físico resultante es el deseado', () => {
    for (const edge of ['long', 'short', 'none'] as const) {
      const mode = defaultDuplexMode(edge)
      const desired = { x: 54, y: 53 }
      const printer = printerPointForSheetPoint(desired, mode, A4, EPS)
      const physical = sheetPointForPrinterPoint(printer, mode, A4, EPS)
      expect(physical.x).toBeCloseTo(desired.x, 6)
      expect(physical.y).toBeCloseTo(desired.y, 6)
    }
  })

  it('el frente no lleva espejo ni compensación; el reverso sí', () => {
    const mode = defaultDuplexMode('long')
    const params = {
      cellOrigin: { x: 10, y: 10 },
      frameSize: { width: 54, height: 86 },
      cardFlip: 'horizontal' as const,
      mode,
      sheet: A4,
      offset: EPS,
    }
    const front = cardFaceTransform({ ...params, face: 'front' })
    const back = cardFaceTransform({ ...params, face: 'back' })

    const local = { x: 10, y: 43 }

    // Frente: cae directamente en la hoja
    expect(apply(front, local)).toEqual({ x: 20, y: 53 })

    // Reverso: al deshacer la impresión, cae en la celda girada de la tarjeta
    const backPoint = apply(back, local)
    const physical = sheetPointForPrinterPoint(backPoint, mode, A4, EPS)
    expect(physical.x).toBeCloseTo(10 + (54 - 10), 6)
    expect(physical.y).toBeCloseTo(10 + 43, 6)
  })

  it('gira el arte en vertical cuando la tarjeta se voltea como calendario', () => {
    const mode = defaultDuplexMode('short')
    const t = cardFaceTransform({
      face: 'back',
      cellOrigin: { x: 0, y: 0 },
      frameSize: { width: 60, height: 92 },
      cardFlip: 'vertical',
      mode,
      sheet: A4,
      offset: { dx: 0, dy: 0 },
    })
    const physical = sheetPointForPrinterPoint(apply(t, { x: 0, y: 0 }), mode, A4, {
      dx: 0,
      dy: 0,
    })
    expect(physical.x).toBeCloseTo(0, 6)
    expect(physical.y).toBeCloseTo(92, 6)
  })
})
