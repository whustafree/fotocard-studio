import { mirror, type Affine } from '../geometry/affine'
import type { SizeMm } from '../model/types'

/** Borde por el que se re-alimenta la hoja al imprimir el reverso. */
export type RefeedEdge = 'long' | 'short' | 'none'

/**
 * Modo de volteo de la hoja.
 * `refeedEdge` es la guía para el usuario; `mirrorH`/`mirrorV` la representación
 * operativa (se pueden sobrescribir manualmente si la impresora se comporta raro).
 */
export interface DuplexMode {
  refeedEdge: RefeedEdge
  mirrorH: boolean
  mirrorV: boolean
}

export function defaultDuplexMode(edge: RefeedEdge): DuplexMode {
  switch (edge) {
    case 'long':
      return { refeedEdge: edge, mirrorH: true, mirrorV: false }
    case 'short':
      return { refeedEdge: edge, mirrorH: false, mirrorV: true }
    case 'none':
      return { refeedEdge: edge, mirrorH: false, mirrorV: false }
  }
}

/** Parte lineal del espejo del reverso: diag(sx, sy). */
export function linearPart(mode: DuplexMode): { sx: number; sy: number } {
  return { sx: mode.mirrorH ? -1 : 1, sy: mode.mirrorV ? -1 : 1 }
}

/** Transformación que lleva coordenadas de impresora a la hoja vista de frente. */
export function mirrorSheet(mode: DuplexMode, sheet: SizeMm): Affine {
  return mirror(sheet, { horizontal: mode.mirrorH, vertical: mode.mirrorV })
}
