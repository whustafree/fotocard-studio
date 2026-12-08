import type { SheetLayout } from './types'

export interface GridFit {
  columns: number
  rows: number
  gridWidth: number
  gridHeight: number
  originX: number
  originY: number
}

/** Calcula cuántas tarjetas caben (con sangrado y separación) y dónde empieza la rejilla. */
export function fitGrid(layout: SheetLayout): GridFit {
  const artW = layout.cardSize.width + layout.bleed * 2
  const artH = layout.cardSize.height + layout.bleed * 2
  const availableW = layout.sheet.width - layout.marginLeft - layout.marginRight
  const availableH = layout.sheet.height - layout.marginTop - layout.marginBottom

  const columns = Math.max(0, Math.floor((availableW + layout.gapX) / (artW + layout.gapX)))
  const rows = Math.max(0, Math.floor((availableH + layout.gapY) / (artH + layout.gapY)))

  const gridWidth = columns * artW + Math.max(0, columns - 1) * layout.gapX
  const gridHeight = rows * artH + Math.max(0, rows - 1) * layout.gapY

  return {
    columns,
    rows,
    gridWidth,
    gridHeight,
    originX: layout.marginLeft + (availableW - gridWidth) / 2,
    originY: layout.marginTop + (availableH - gridHeight) / 2,
  }
}
