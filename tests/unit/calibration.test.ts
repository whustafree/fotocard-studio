import { describe, expect, it } from 'vitest'
import { apply } from '../../src/core/geometry/affine'
import {
  buildCalibrationSheet,
  measureOffset,
  validateOffset,
} from '../../src/core/registration/calibration'
import { defaultDuplexMode, mirrorSheet } from '../../src/core/registration/duplex'

const A4 = { width: 210, height: 297 }

describe('hoja de calibración', () => {
  it('genera 9 cruces en ambas caras', () => {
    const sheet = buildCalibrationSheet({ sheet: A4, mode: defaultDuplexMode('long') })
    expect(sheet.front).toHaveLength(9)
    expect(sheet.back).toHaveLength(9)
  })

  it('coloca las cruces del reverso en la posición espejada', () => {
    const mode = defaultDuplexMode('long')
    const sheet = buildCalibrationSheet({ sheet: A4, mode })
    const m = mirrorSheet(mode, A4)

    sheet.front.forEach((front, i) => {
      const expected = apply(m, front.sheet)
      expect(sheet.back[i]!.sheet.x).toBeCloseTo(expected.x, 9)
      expect(sheet.back[i]!.sheet.y).toBeCloseTo(expected.y, 9)
    })
  })

  it('ignora la compensación guardada (no realimenta el error)', () => {
    const mode = defaultDuplexMode('long')
    const saved = {
      dx: 5,
      dy: -3,
      spreadMm: 0.1,
      measuredAt: '2026-01-01T00:00:00Z',
      perCross: [],
      source: 'manual' as const,
    }
    const withOffset = buildCalibrationSheet({ sheet: A4, mode, savedOffset: saved })
    const without = buildCalibrationSheet({ sheet: A4, mode, savedOffset: null })
    expect(withOffset).toEqual(without)
  })
})

describe('medición del desplazamiento', () => {
  it('devuelve la mediana y el spread', () => {
    const dxs = [0.6, 0.8, 1.0, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8]
    const perCross = dxs.map((dx, i) => ({ id: `c${i}`, dx, dy: 0 }))
    const m = measureOffset(perCross)
    expect(m.dx).toBeCloseTo(0.8, 6)
    expect(m.spreadMm).toBeCloseTo(0.4, 6)
    expect(m.driftWarning).toBe(false)
  })

  it('advierte deriva si el spread supera 0.5 mm', () => {
    const perCross = [0, 0.5, 1.0, 1.5, 1.2, 0.2, 0.9, 0.4, 1.1].map((dx, i) => ({
      id: `c${i}`,
      dx,
      dy: 0,
    }))
    expect(measureOffset(perCross).driftWarning).toBe(true)
  })

  it('rechaza desplazamientos mayores a 15 mm', () => {
    expect(() => validateOffset({ dx: 15.1, dy: 0 })).toThrow(/15/)
  })

  it('rechaza NaN e Infinity', () => {
    expect(() => validateOffset({ dx: NaN, dy: 0 })).toThrow()
    expect(() => validateOffset({ dx: 0, dy: Infinity })).toThrow()
  })

  it('acepta desplazamientos dentro del límite', () => {
    expect(() => validateOffset({ dx: 15, dy: -15 })).not.toThrow()
  })

  it('lanza si no hay mediciones', () => {
    expect(() => measureOffset([])).toThrow(/mediciones/)
  })

  it('rechaza mediciones no finitas indicando la cruz', () => {
    expect(() => measureOffset([{ id: 'c7', dx: NaN, dy: 0 }])).toThrow(/c7/)
  })

  it('calcula la mediana con un número par de mediciones', () => {
    const m = measureOffset([
      { id: 'a', dx: 0, dy: 0 },
      { id: 'b', dx: 1, dy: 2 },
    ])
    expect(m.dx).toBeCloseTo(0.5, 9)
    expect(m.dy).toBeCloseTo(1, 9)
  })

  it('respeta un umbral de deriva personalizado', () => {
    const perCross = [0, 0.3, 0.6].map((dx, i) => ({ id: `c${i}`, dx, dy: 0 }))
    expect(measureOffset(perCross, { driftThresholdMm: 0.2 }).driftWarning).toBe(true)
    expect(measureOffset(perCross, { driftThresholdMm: 1 }).driftWarning).toBe(false)
  })
})
