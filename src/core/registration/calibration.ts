import { apply } from '../geometry/affine'
import type { PointMm, SizeMm } from '../model/types'
import { mirrorSheet, type DuplexMode } from './duplex'

export const MAX_OFFSET_MM = 15
export const DRIFT_THRESHOLD_MM = 0.5

export interface CrossMark {
  id: string
  face: 'front' | 'back'
  sheet: PointMm
}

export interface PerCrossMeasurement {
  id: string
  dx: number
  dy: number
}

export interface CalibrationOffset {
  dx: number
  dy: number
  spreadMm: number
  measuredAt: string
  perCross: PerCrossMeasurement[]
  source: 'manual' | 'drag'
}

/** 9 cruces: esquinas, puntos medios de bordes y centro. */
export function calibrationCrosses(sheet: SizeMm, margin = 10): PointMm[] {
  const xs = [margin, sheet.width / 2, sheet.width - margin]
  const ys = [margin, sheet.height / 2, sheet.height - margin]
  const points: PointMm[] = []
  for (const y of ys) {
    for (const x of xs) {
      points.push({ x, y })
    }
  }
  return points
}

/**
 * Genera las cruces de frente y reverso.
 * La compensación guardada se recibe a propósito y se IGNORA: la hoja de
 * calibración debe medir el error crudo, sin realimentarlo.
 */
export function buildCalibrationSheet(params: {
  sheet: SizeMm
  mode: DuplexMode
  savedOffset?: CalibrationOffset | null
}): { front: CrossMark[]; back: CrossMark[] } {
  const points = calibrationCrosses(params.sheet)
  const m = mirrorSheet(params.mode, params.sheet)
  return {
    front: points.map((sheet, i) => ({ id: `c${i}`, face: 'front' as const, sheet })),
    back: points.map((sheet, i) => ({
      id: `c${i}`,
      face: 'back' as const,
      sheet: apply(m, sheet),
    })),
  }
}

export function validateOffset(offset: { dx: number; dy: number }): void {
  for (const value of [offset.dx, offset.dy]) {
    if (!Number.isFinite(value)) {
      throw new Error('El desplazamiento debe ser un número finito')
    }
  }
  if (Math.abs(offset.dx) > MAX_OFFSET_MM || Math.abs(offset.dy) > MAX_OFFSET_MM) {
    throw new Error(`El desplazamiento no puede superar ${MAX_OFFSET_MM} mm por eje`)
  }
}

function median(values: number[]): number {
  if (values.length === 0) throw new Error('No hay mediciones')
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1]! + sorted[mid]!) / 2
  }
  return sorted[mid]!
}

export interface OffsetMeasurement {
  dx: number
  dy: number
  spreadMm: number
  driftWarning: boolean
  count: number
}

/**
 * Calcula el desplazamiento a partir de varias cruces medidas.
 * Usa la mediana (robusta a outliers) y reporta el spread máximo entre ejes.
 */
export function measureOffset(
  perCross: PerCrossMeasurement[],
  options: { driftThresholdMm?: number } = {},
): OffsetMeasurement {
  if (perCross.length === 0) {
    throw new Error('No hay mediciones para calcular el desplazamiento')
  }
  for (const c of perCross) {
    if (!Number.isFinite(c.dx) || !Number.isFinite(c.dy)) {
      throw new Error(`Medición inválida en la cruz ${c.id}`)
    }
  }
  const threshold = options.driftThresholdMm ?? DRIFT_THRESHOLD_MM
  const dx = median(perCross.map((c) => c.dx))
  const dy = median(perCross.map((c) => c.dy))
  const dxs = perCross.map((c) => c.dx)
  const dys = perCross.map((c) => c.dy)
  const spreadMm = Math.max(
    Math.max(...dxs) - Math.min(...dxs),
    Math.max(...dys) - Math.min(...dys),
  )
  return { dx, dy, spreadMm, driftWarning: spreadMm > threshold, count: perCross.length }
}
