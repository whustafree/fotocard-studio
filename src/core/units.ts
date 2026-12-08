import type { SizeMm } from './model/types'

/** Constantes de conversión y dimensiones estándar en milímetros. */

export const MM_PER_INCH = 25.4
export const PT_PER_INCH = 72
export const DEFAULT_DPI = 300

export const A4_MM: SizeMm = { width: 210, height: 297 }
export const LETTER_MM: SizeMm = { width: 215.9, height: 279.4 }
export const CARD_MM: SizeMm = { width: 54, height: 86 }
export const BLEED_MM = 3
export const SAFE_INSET_MM = 3

export function mmToPx(mm: number, dpi: number = DEFAULT_DPI): number {
  return Math.round((mm / MM_PER_INCH) * dpi)
}

export function pxToMm(px: number, dpi: number = DEFAULT_DPI): number {
  return (px / dpi) * MM_PER_INCH
}

export function mmToPt(mm: number): number {
  return (mm / MM_PER_INCH) * PT_PER_INCH
}

export function ptToMm(pt: number): number {
  return (pt / PT_PER_INCH) * MM_PER_INCH
}
