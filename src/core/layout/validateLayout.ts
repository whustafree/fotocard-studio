import { fitGrid } from './fitGrid'
import type { SheetLayout } from './types'

function assertNonNegative(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${name} debe ser un número finito mayor o igual a 0`)
  }
}

/** Valida la configuración y que al menos una tarjeta quepa en la hoja. */
export function validateLayout(layout: SheetLayout): void {
  const { sheet, cardSize } = layout

  if (!Number.isFinite(sheet.width) || !Number.isFinite(sheet.height) || sheet.width <= 0 || sheet.height <= 0) {
    throw new Error('La hoja debe tener dimensiones positivas')
  }
  if (!Number.isFinite(cardSize.width) || !Number.isFinite(cardSize.height) || cardSize.width <= 0 || cardSize.height <= 0) {
    throw new Error('La tarjeta debe tener dimensiones positivas')
  }

  assertNonNegative('El margen superior', layout.marginTop)
  assertNonNegative('El margen derecho', layout.marginRight)
  assertNonNegative('El margen inferior', layout.marginBottom)
  assertNonNegative('El margen izquierdo', layout.marginLeft)
  assertNonNegative('La separación horizontal', layout.gapX)
  assertNonNegative('La separación vertical', layout.gapY)
  assertNonNegative('El sangrado', layout.bleed)
  assertNonNegative('La zona segura', layout.safeInset)

  if (layout.safeInset * 2 >= Math.min(cardSize.width, cardSize.height)) {
    throw new Error('La zona segura no puede ocupar toda la tarjeta')
  }

  const fit = fitGrid(layout)
  if (fit.columns < 1 || fit.rows < 1) {
    throw new Error('Las tarjetas no caben en la hoja con los márgenes actuales')
  }
}
