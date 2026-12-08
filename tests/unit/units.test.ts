import { describe, expect, it } from 'vitest'
import {
  A4_MM,
  LETTER_MM,
  mmToPt,
  mmToPx,
  ptToMm,
  pxToMm,
} from '../../src/core/units'

describe('unidades', () => {
  it('convierte 54 mm a 638 px a 300 DPI', () => {
    expect(mmToPx(54, 300)).toBe(638)
  })

  it('convierte 86 mm a 1016 px a 300 DPI', () => {
    expect(mmToPx(86, 300)).toBe(1016)
  })

  it('invierte px→mm dentro de medio píxel a 300 DPI (≈0.042 mm)', () => {
    // mmToPx redondea a píxeles enteros: 1 px = 25.4/300 ≈ 0.0847 mm,
    // por lo que el error máximo de ida y vuelta es medio píxel.
    for (const mm of [10, 54, 86, 210, 297]) {
      expect(Math.abs(pxToMm(mmToPx(mm, 300), 300) - mm)).toBeLessThan(0.05)
    }
  })

  it('convierte A4 a puntos exactos', () => {
    expect(mmToPt(A4_MM.width)).toBeCloseTo(595.2756, 3)
    expect(mmToPt(A4_MM.height)).toBeCloseTo(841.8898, 3)
  })

  it('convierte Letter a puntos exactos', () => {
    expect(mmToPt(LETTER_MM.width)).toBeCloseTo(612, 3)
    expect(mmToPt(LETTER_MM.height)).toBeCloseTo(792, 3)
  })

  it('convierte puntos a mm (inverso de mmToPt)', () => {
    expect(ptToMm(72)).toBeCloseTo(25.4, 9)
    expect(ptToMm(mmToPt(54))).toBeCloseTo(54, 9)
  })
})
