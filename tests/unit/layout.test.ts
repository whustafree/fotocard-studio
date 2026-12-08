import { describe, expect, it } from 'vitest'
import { computeCells } from '../../src/core/layout/computeCells'
import { defaultLayout } from '../../src/core/layout/defaults'
import { cropMarksForCell } from '../../src/core/layout/marks'
import { validateLayout } from '../../src/core/layout/validateLayout'
import { A4_MM, LETTER_MM } from '../../src/core/units'

describe('layout de hoja', () => {
  it('A4 portrait produce 6 celdas (3×2)', () => {
    const cells = computeCells(defaultLayout(A4_MM))
    expect(cells).toHaveLength(6)
    expect(new Set(cells.map((c) => c.col)).size).toBe(3)
    expect(new Set(cells.map((c) => c.row)).size).toBe(2)
  })

  it('Letter produce 6 celdas', () => {
    expect(computeCells(defaultLayout(LETTER_MM))).toHaveLength(6)
  })

  it('cada celda tiene arte 60×92, corte 54×86 y zona segura 48×80', () => {
    const [cell] = computeCells(defaultLayout(A4_MM))
    expect(cell).toBeDefined()
    expect(cell!.art.width).toBeCloseTo(60, 9)
    expect(cell!.art.height).toBeCloseTo(92, 9)
    expect(cell!.trim.width).toBeCloseTo(54, 9)
    expect(cell!.trim.height).toBeCloseTo(86, 9)
    expect(cell!.safe.width).toBeCloseTo(48, 9)
    expect(cell!.safe.height).toBeCloseTo(80, 9)
  })

  it('las celdas caben dentro de los márgenes y no se solapan', () => {
    const layout = defaultLayout(A4_MM)
    const cells = computeCells(layout)
    for (const cell of cells) {
      expect(cell.art.x).toBeGreaterThanOrEqual(layout.marginLeft - 1e-9)
      expect(cell.art.y).toBeGreaterThanOrEqual(layout.marginTop - 1e-9)
      expect(cell.art.x + cell.art.width).toBeLessThanOrEqual(
        layout.sheet.width - layout.marginRight + 1e-9,
      )
      expect(cell.art.y + cell.art.height).toBeLessThanOrEqual(
        layout.sheet.height - layout.marginBottom + 1e-9,
      )
    }
    for (let i = 0; i < cells.length; i++) {
      for (let j = i + 1; j < cells.length; j++) {
        const a = cells[i]!
        const b = cells[j]!
        const overlapsX = a.art.x < b.art.x + b.art.width && b.art.x < a.art.x + a.art.width
        const overlapsY = a.art.y < b.art.y + b.art.height && b.art.y < a.art.y + a.art.height
        expect(overlapsX && overlapsY).toBe(false)
      }
    }
  })

  it('rechaza layouts que no caben en la hoja', () => {
    expect(() => validateLayout({ ...defaultLayout(A4_MM), marginTop: 200 })).toThrow()
    expect(() => computeCells({ ...defaultLayout(A4_MM), marginTop: 200 })).toThrow()
  })

  it('rechaza tamaños de tarjeta inválidos', () => {
    expect(() =>
      validateLayout({ ...defaultLayout(A4_MM), cardSize: { width: 0, height: 86 } }),
    ).toThrow()
    expect(() => validateLayout({ ...defaultLayout(A4_MM), bleed: -1 })).toThrow()
    expect(() => validateLayout({ ...defaultLayout(A4_MM), safeInset: 30 })).toThrow()
  })
})

describe('marcas de corte', () => {
  it('genera 8 segmentos por tarjeta', () => {
    const cell = computeCells(defaultLayout(A4_MM))[0]!
    expect(cropMarksForCell(cell)).toHaveLength(8)
  })

  it('las marcas quedan fuera del área de corte', () => {
    const cell = computeCells(defaultLayout(A4_MM))[0]!
    const { x, y, width, height } = cell.trim
    for (const seg of cropMarksForCell(cell)) {
      const outside =
        Math.max(seg.x1, seg.x2) <= x + 1e-9 ||
        Math.min(seg.x1, seg.x2) >= x + width - 1e-9 ||
        Math.max(seg.y1, seg.y2) <= y + 1e-9 ||
        Math.min(seg.y1, seg.y2) >= y + height - 1e-9
      expect(outside).toBe(true)
    }
  })
})
