import type { Cell, LineSegment } from './types'

export interface CropMarkOptions {
  /** Separación entre el corte y el inicio de la marca. */
  gapMm?: number
  /** Longitud de cada segmento. */
  lengthMm?: number
}

/**
 * Marcas de corte de una tarjeta: 8 segmentos (2 por esquina).
 * Siempre quedan fuera del área de corte.
 */
export function cropMarksForCell(cell: Cell, options: CropMarkOptions = {}): LineSegment[] {
  const gap = options.gapMm ?? 1
  const len = options.lengthMm ?? 3
  const { x, y, width, height } = cell.trim
  const left = x - gap
  const right = x + width + gap
  const top = y - gap
  const bottom = y + height + gap

  return [
    // Esquina superior izquierda
    { x1: left - len, y1: y, x2: left, y2: y },
    { x1: x, y1: top - len, x2: x, y2: top },
    // Esquina superior derecha
    { x1: right, y1: y, x2: right + len, y2: y },
    { x1: x + width, y1: top - len, x2: x + width, y2: top },
    // Esquina inferior izquierda
    { x1: left - len, y1: y + height, x2: left, y2: y + height },
    { x1: x, y1: bottom, x2: x, y2: bottom + len },
    // Esquina inferior derecha
    { x1: right, y1: y + height, x2: right + len, y2: y + height },
    { x1: x + width, y1: bottom, x2: x + width, y2: bottom + len },
  ]
}
