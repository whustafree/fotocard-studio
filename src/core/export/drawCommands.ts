import { apply } from '../geometry/affine'
import type { ImageFit } from '../geometry/fit'
import type { PointMm, RectMm, SizeMm } from '../model/types'
import type { LineSegment, SheetLayout } from '../layout/types'
import { computeCells } from '../layout/computeCells'
import { cropMarksForCell } from '../layout/marks'
import { buildCalibrationSheet } from '../registration/calibration'
import {
  cardFaceTransform,
  printerPointForSheetPoint,
  type CardFlip,
  type OffsetMm,
} from '../registration/compensate'
import { linearPart, type DuplexMode } from '../registration/duplex'

/** Comando de dibujo independiente del renderizador (pantalla, PDF o PNG). */
export type DrawCommand =
  | { kind: 'line'; segment: LineSegment; widthMm: number; role: 'crop' | 'ruler' }
  | { kind: 'cross'; center: PointMm; sizeMm: number; widthMm: number }
  | {
      kind: 'text'
      position: PointMm
      text: string
      sizeMm: number
      mirrored?: boolean
      anchor?: 'start' | 'middle'
    }
  | { kind: 'ruler'; start: PointMm; lengthMm: number; widthMm: number }
  | {
      kind: 'image'
      assetId: string
      rect: RectMm
      flipH: boolean
      flipV: boolean
      fit: ImageFit
    }

export interface DrawPage {
  label: string
  commands: DrawCommand[]
}

const CROSS_SIZE_MM = 6
const CROSS_WIDTH_MM = 0.3
const LABEL_SIZE_MM = 2.6

function rectFromPoints(p1: PointMm, p2: PointMm): RectMm {
  return {
    x: Math.min(p1.x, p2.x),
    y: Math.min(p1.y, p2.y),
    width: Math.abs(p2.x - p1.x),
    height: Math.abs(p2.y - p1.y),
  }
}

function transformSegment(seg: LineSegment, fn: (p: PointMm) => PointMm): LineSegment {
  const p1 = fn({ x: seg.x1, y: seg.y1 })
  const p2 = fn({ x: seg.x2, y: seg.y2 })
  return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y }
}

function calibrationPageCommands(
  sheet: SizeMm,
  marks: ReturnType<typeof buildCalibrationSheet>['front'],
  faceLabel: string,
  mirrored: boolean,
): DrawCommand[] {
  const commands: DrawCommand[] = [
    {
      kind: 'text',
      position: { x: sheet.width / 2, y: 6 },
      text: `ESCALA 100% - NO AJUSTAR A PÁGINA · ${faceLabel}`,
      sizeMm: 3.2,
      anchor: 'middle',
      ...(mirrored ? { mirrored } : {}),
    },
    { kind: 'ruler', start: { x: 10, y: sheet.height - 10 }, lengthMm: 100, widthMm: 0.4 },
  ]
  for (const mark of marks) {
    commands.push({ kind: 'cross', center: mark.sheet, sizeMm: CROSS_SIZE_MM, widthMm: CROSS_WIDTH_MM })
    commands.push({
      kind: 'text',
      position: { x: mark.sheet.x + 4, y: mark.sheet.y + 4 },
      text: mark.id,
      sizeMm: LABEL_SIZE_MM,
      ...(mirrored ? { mirrored } : {}),
    })
  }
  return commands
}

/** Dos páginas imprimibles de calibración: frente y reverso (sin compensación). */
export function calibrationPages(
  sheet: SizeMm,
  mode: DuplexMode,
  savedOffset?: Parameters<typeof buildCalibrationSheet>[0]['savedOffset'],
): DrawPage[] {
  const marks = buildCalibrationSheet({ sheet, mode, savedOffset: savedOffset ?? null })
  const edgeLabel = mode.refeedEdge === 'none' ? 'sin re-alimentación' : `borde ${mode.refeedEdge === 'long' ? 'largo' : 'corto'}`
  return [
    { label: 'Frente', commands: calibrationPageCommands(sheet, marks.front, 'FRENTE', false) },
    {
      label: 'Reverso',
      commands: calibrationPageCommands(sheet, marks.back, `REVERSO · ${edgeLabel}`, true),
    },
  ]
}

export interface ProductionCard {
  frontAssetId?: string
  backAssetId?: string
}

export interface ProductionParams {
  layout: SheetLayout
  mode: DuplexMode
  offset: OffsetMm
  cardFlip: CardFlip
  cards: ProductionCard[]
  /** Cómo encaja cada imagen en su celda. Por defecto «cover» (recorta sin deformar). */
  imageFit?: ImageFit
}

/** Dos páginas de producción (frente/reverso) con las tarjetas en las mismas celdas. */
export function productionPages(params: ProductionParams): { front: DrawPage; back: DrawPage } {
  const { layout, mode, offset, cardFlip, cards } = params
  const imageFit = params.imageFit ?? 'cover'
  const sheet = layout.sheet
  const cells = computeCells(layout)
  const { sx, sy } = linearPart(mode)
  const flipX = cardFlip === 'horizontal' ? -1 : 1
  const flipY = cardFlip === 'vertical' ? -1 : 1
  const rasterFlipH = sx * flipX < 0
  const rasterFlipV = sy * flipY < 0
  const toPrinter = (p: PointMm) => printerPointForSheetPoint(p, mode, sheet, offset)

  const front: DrawCommand[] = []
  const back: DrawCommand[] = []

  cells.forEach((cell, i) => {
    const card = cards[i]
    if (card?.frontAssetId) {
      front.push({
        kind: 'image',
        assetId: card.frontAssetId,
        rect: cell.art,
        flipH: false,
        flipV: false,
        fit: imageFit,
      })
    }
    if (card?.backAssetId) {
      const t = cardFaceTransform({
        face: 'back',
        cellOrigin: { x: cell.art.x, y: cell.art.y },
        frameSize: { width: cell.art.width, height: cell.art.height },
        cardFlip,
        mode,
        sheet,
        offset,
      })
      const rect = rectFromPoints(
        apply(t, { x: 0, y: 0 }),
        apply(t, { x: cell.art.width, y: cell.art.height }),
      )
      back.push({
        kind: 'image',
        assetId: card.backAssetId,
        rect,
        flipH: rasterFlipH,
        flipV: rasterFlipV,
        fit: imageFit,
      })
    }

    if (layout.cropMarks) {
      for (const seg of cropMarksForCell(cell)) {
        front.push({ kind: 'line', segment: seg, widthMm: 0.2, role: 'crop' })
        back.push({ kind: 'line', segment: transformSegment(seg, toPrinter), widthMm: 0.2, role: 'crop' })
      }
    }
  })

  const info = `Reverso · ${mode.refeedEdge === 'none' ? 'sin re-alimentación' : `borde ${mode.refeedEdge === 'long' ? 'largo' : 'corto'}`} · dx=${offset.dx.toFixed(1)} dy=${offset.dy.toFixed(1)} mm`
  front.push({ kind: 'text', position: { x: 10, y: sheet.height - 5 }, text: 'Frente', sizeMm: 3 })
  back.push({ kind: 'text', position: { x: 10, y: sheet.height - 5 }, text: info, sizeMm: 3, mirrored: true })

  return {
    front: { label: 'Frente', commands: front },
    back: { label: 'Reverso', commands: back },
  }
}
