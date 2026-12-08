import { describe, expect, it } from 'vitest'
import { containRect, coverRect, fitRect } from '../../src/core/geometry/fit'

const CONTAINER = { width: 60, height: 92 } // arte de la fotocard

describe('ajuste de imagen al marco (sin deformar)', () => {
  it('cover: imagen cuadrada llena la altura y recorta el ancho', () => {
    const r = coverRect(CONTAINER, 1)
    expect(r.height).toBeCloseTo(92, 9)
    expect(r.width).toBeCloseTo(92, 9)
    expect(r.x).toBeCloseTo((60 - 92) / 2, 9)
    expect(r.y).toBeCloseTo(0, 9)
  })

  it('cover: imagen muy vertical llena el ancho y recorta la altura', () => {
    const r = coverRect(CONTAINER, 0.5)
    expect(r.width).toBeCloseTo(60, 9)
    expect(r.height).toBeCloseTo(120, 9)
    expect(r.x).toBeCloseTo(0, 9)
    expect(r.y).toBeCloseTo((92 - 120) / 2, 9)
  })

  it('cover: con la misma proporción coincide con el marco', () => {
    const r = coverRect(CONTAINER, 60 / 92)
    expect(r.x).toBeCloseTo(0, 9)
    expect(r.y).toBeCloseTo(0, 9)
    expect(r.width).toBeCloseTo(60, 9)
    expect(r.height).toBeCloseTo(92, 9)
  })

  it('contain: la imagen siempre cabe dentro del marco', () => {
    for (const aspect of [0.5, 1, 2, 60 / 92]) {
      const r = containRect(CONTAINER, aspect)
      expect(r.width).toBeLessThanOrEqual(60 + 1e-9)
      expect(r.height).toBeLessThanOrEqual(92 + 1e-9)
      expect(r.x).toBeGreaterThanOrEqual(-1e-9)
      expect(r.y).toBeGreaterThanOrEqual(-1e-9)
    }
  })

  it('contain: centra la imagen vertical u horizontalmente', () => {
    const square = containRect(CONTAINER, 1)
    expect(square.width).toBeCloseTo(60, 9)
    expect(square.height).toBeCloseTo(60, 9)
    expect(square.y).toBeCloseTo((92 - 60) / 2, 9)

    const wide = containRect(CONTAINER, 2)
    expect(wide.width).toBeCloseTo(60, 9)
    expect(wide.height).toBeCloseTo(30, 9)
  })

  it('nunca deforma: width/height === aspect en cover y contain', () => {
    for (const aspect of [0.5, 1, 2, 1.5]) {
      for (const r of [coverRect(CONTAINER, aspect), containRect(CONTAINER, aspect)]) {
        expect(r.width / r.height).toBeCloseTo(aspect, 9)
      }
    }
  })

  it('stretch devuelve el marco completo (deformación deliberada)', () => {
    expect(fitRect(CONTAINER, 1.3, 'stretch')).toEqual({ x: 0, y: 0, width: 60, height: 92 })
  })

  it('fitRect delega en cover y contain', () => {
    expect(fitRect(CONTAINER, 1, 'cover')).toEqual(coverRect(CONTAINER, 1))
    expect(fitRect(CONTAINER, 1, 'contain')).toEqual(containRect(CONTAINER, 1))
  })

  it('rechaza proporciones inválidas', () => {
    expect(() => coverRect(CONTAINER, 0)).toThrow()
    expect(() => coverRect(CONTAINER, NaN)).toThrow()
    expect(() => containRect(CONTAINER, -1)).toThrow()
  })
})
