import type { PointMm, SizeMm } from '../model/types'

/**
 * Transformaciones afines 2D representadas como
 * x' = a·x + b·y + c ; y' = d·x + e·y + f
 */
export interface Affine {
  a: number
  b: number
  c: number
  d: number
  e: number
  f: number
}

export const identity: Affine = { a: 1, b: 0, c: 0, d: 0, e: 1, f: 0 }

export function translate(tx: number, ty: number): Affine {
  return { a: 1, b: 0, c: tx, d: 0, e: 1, f: ty }
}

export function scale(sx: number, sy: number): Affine {
  return { a: sx, b: 0, c: 0, d: 0, e: sy, f: 0 }
}

/** m1 ∘ m2: aplica m2 primero y luego m1. */
export function multiply(m1: Affine, m2: Affine): Affine {
  return {
    a: m1.a * m2.a + m1.b * m2.d,
    b: m1.a * m2.b + m1.b * m2.e,
    c: m1.a * m2.c + m1.b * m2.f + m1.c,
    d: m1.d * m2.a + m1.e * m2.d,
    e: m1.d * m2.b + m1.e * m2.e,
    f: m1.d * m2.c + m1.e * m2.f + m1.f,
  }
}

/** Compone transformaciones: la última se aplica primero. */
export function compose(...transforms: Affine[]): Affine {
  return transforms.reduce((acc, m) => multiply(acc, m), identity)
}

export function apply(m: Affine, p: PointMm): PointMm {
  return { x: m.a * p.x + m.b * p.y + m.c, y: m.d * p.x + m.e * p.y + m.f }
}

export function invert(m: Affine): Affine {
  const det = m.a * m.e - m.b * m.d
  if (!Number.isFinite(det) || Math.abs(det) < 1e-12) {
    throw new Error('La transformación no es invertible')
  }
  const ia = m.e / det
  const ib = -m.b / det
  const id = -m.d / det
  const ie = m.a / det
  return {
    a: ia,
    b: ib,
    c: -(ia * m.c + ib * m.f),
    d: id,
    e: ie,
    f: -(id * m.c + ie * m.f),
  }
}

/** Espeja respecto al centro de una hoja (o cualquier rectángulo). */
export function mirror(
  sheet: SizeMm,
  axes: { horizontal: boolean; vertical: boolean },
): Affine {
  const sx = axes.horizontal ? -1 : 1
  const sy = axes.vertical ? -1 : 1
  return {
    a: sx,
    b: 0,
    c: axes.horizontal ? sheet.width : 0,
    d: 0,
    e: sy,
    f: axes.vertical ? sheet.height : 0,
  }
}
