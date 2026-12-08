import type { RectMm, SizeMm } from '../model/types'

/** Configuración de una hoja de impresión con varias tarjetas. */
export interface SheetLayout {
  sheet: SizeMm
  orientation: 'portrait' | 'landscape'
  marginTop: number
  marginRight: number
  marginBottom: number
  marginLeft: number
  gapX: number
  gapY: number
  cardSize: SizeMm
  /** Sangrado alrededor del área de corte. */
  bleed: number
  /** Margen interior desde el corte hasta la zona segura. */
  safeInset: number
  cropMarks: boolean
  registrationMarks: boolean
}

export interface Cell {
  index: number
  col: number
  row: number
  /** Área de corte final (54×86 por defecto). */
  trim: RectMm
  /** Área con sangrado (60×92 por defecto). */
  art: RectMm
  /** Zona segura para contenido crítico (48×80 por defecto). */
  safe: RectMm
}

export interface LineSegment {
  x1: number
  y1: number
  x2: number
  y2: number
}
