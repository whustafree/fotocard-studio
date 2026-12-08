/** Tipos geométricos básicos. Todas las coordenadas están en milímetros. */

export interface PointMm {
  x: number
  y: number
}

export interface SizeMm {
  width: number
  height: number
}

export interface RectMm extends PointMm, SizeMm {}
