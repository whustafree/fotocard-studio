import { fitGrid } from './fitGrid'
import { validateLayout } from './validateLayout'
import type { Cell, SheetLayout } from './types'

/** Genera las celdas de una hoja, centradas y con arte, corte y zona segura. */
export function computeCells(layout: SheetLayout): Cell[] {
  validateLayout(layout)
  const fit = fitGrid(layout)
  const artW = layout.cardSize.width + layout.bleed * 2
  const artH = layout.cardSize.height + layout.bleed * 2

  const cells: Cell[] = []
  for (let row = 0; row < fit.rows; row++) {
    for (let col = 0; col < fit.columns; col++) {
      const artX = fit.originX + col * (artW + layout.gapX)
      const artY = fit.originY + row * (artH + layout.gapY)
      cells.push({
        index: cells.length,
        col,
        row,
        art: { x: artX, y: artY, width: artW, height: artH },
        trim: {
          x: artX + layout.bleed,
          y: artY + layout.bleed,
          width: layout.cardSize.width,
          height: layout.cardSize.height,
        },
        safe: {
          x: artX + layout.bleed + layout.safeInset,
          y: artY + layout.bleed + layout.safeInset,
          width: layout.cardSize.width - layout.safeInset * 2,
          height: layout.cardSize.height - layout.safeInset * 2,
        },
      })
    }
  }
  return cells
}
