import {
  PDFDocument,
  StandardFonts,
  clip,
  closePath,
  endPath,
  lineTo,
  moveTo,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  scale,
  translate,
  type PDFFont,
  type PDFImage,
  type PDFPage,
} from 'pdf-lib'
import type { SizeMm } from '../model/types'
import { fitRect } from '../geometry/fit'
import { mmToPt } from '../units'
import type { DuplexMode } from '../registration/duplex'
import type { CalibrationOffset } from '../registration/calibration'
import type { CardFlip, OffsetMm } from '../registration/compensate'
import type { SheetLayout } from '../layout/types'
import type { ImageFit } from '../geometry/fit'
import {
  calibrationPages,
  productionPages,
  type DrawCommand,
  type DrawPage,
  type ProductionCard,
} from './drawCommands'

export interface PdfAsset {
  bytes: Uint8Array
  mime: 'image/png' | 'image/jpeg'
}

export type AssetMap = ReadonlyMap<string, PdfAsset>

interface PdfContext {
  page: PDFPage
  sheet: SizeMm
  font: PDFFont
  assets: AssetMap
  imageCache: Map<string, PDFImage>
}

/** x en mm (origen izquierda) → puntos. */
function xPt(mm: number): number {
  return mmToPt(mm)
}

/** y en mm (origen superior) → puntos (origen inferior de PDF). */
function yPt(sheet: SizeMm, mm: number): number {
  return mmToPt(sheet.height) - mmToPt(mm)
}

function drawText(ctx: PdfContext, cmd: Extract<DrawCommand, { kind: 'text' }>): void {
  const size = mmToPt(cmd.sizeMm)
  let x = xPt(cmd.position.x)
  const y = yPt(ctx.sheet, cmd.position.y) - size
  const width = ctx.font.widthOfTextAtSize(cmd.text, size)
  if (cmd.anchor === 'middle') x -= width / 2

  if (cmd.mirrored) {
    ctx.page.pushOperators(
      pushGraphicsState(),
      translate(x + width, y),
      scale(-1, 1),
    )
    ctx.page.drawText(cmd.text, { x: 0, y: 0, size, font: ctx.font, color: rgb(0, 0, 0) })
    ctx.page.pushOperators(popGraphicsState())
    return
  }
  ctx.page.drawText(cmd.text, { x, y, size, font: ctx.font, color: rgb(0, 0, 0) })
}

async function drawImageCommand(
  ctx: PdfContext,
  cmd: Extract<DrawCommand, { kind: 'image' }>,
): Promise<void> {
  const asset = ctx.assets.get(cmd.assetId)
  if (!asset) return

  let image = ctx.imageCache.get(cmd.assetId)
  if (!image) {
    image =
      asset.mime === 'image/png'
        ? await ctx.page.doc.embedPng(asset.bytes)
        : await ctx.page.doc.embedJpg(asset.bytes)
    ctx.imageCache.set(cmd.assetId, image)
  }

  const x = xPt(cmd.rect.x)
  const y = yPt(ctx.sheet, cmd.rect.y + cmd.rect.height)
  const w = mmToPt(cmd.rect.width)
  const h = mmToPt(cmd.rect.height)

  // Ajuste sin deformar: la imagen conserva su proporción dentro del marco.
  const fit = fitRect(
    { width: cmd.rect.width, height: cmd.rect.height },
    image.width / image.height,
    cmd.fit,
  )
  const dx = mmToPt(fit.x)
  const dy = mmToPt(fit.y)
  const dw = mmToPt(fit.width)
  const dh = mmToPt(fit.height)

  if (cmd.fit === 'cover') {
    // Recorta el sobrante al marco de la celda.
    ctx.page.pushOperators(
      pushGraphicsState(),
      moveTo(x, y),
      lineTo(x + w, y),
      lineTo(x + w, y + h),
      lineTo(x, y + h),
      closePath(),
      clip(),
      endPath(),
    )
  }

  if (cmd.flipH || cmd.flipV) {
    ctx.page.pushOperators(
      pushGraphicsState(),
      translate(cmd.flipH ? x + w : x, cmd.flipV ? y + h : y),
      scale(cmd.flipH ? -1 : 1, cmd.flipV ? -1 : 1),
    )
    ctx.page.drawImage(image, { x: dx, y: dy, width: dw, height: dh })
    ctx.page.pushOperators(popGraphicsState())
  } else {
    ctx.page.drawImage(image, { x: x + dx, y: y + dy, width: dw, height: dh })
  }

  if (cmd.fit === 'cover') {
    ctx.page.pushOperators(popGraphicsState())
  }
}

async function drawCommand(ctx: PdfContext, cmd: DrawCommand): Promise<void> {
  switch (cmd.kind) {
    case 'line':
      ctx.page.drawLine({
        start: { x: xPt(cmd.segment.x1), y: yPt(ctx.sheet, cmd.segment.y1) },
        end: { x: xPt(cmd.segment.x2), y: yPt(ctx.sheet, cmd.segment.y2) },
        thickness: mmToPt(cmd.widthMm),
        color: rgb(0, 0, 0),
      })
      return
    case 'cross': {
      const half = cmd.sizeMm / 2
      const thickness = mmToPt(cmd.widthMm)
      const cx = cmd.center.x
      const cy = cmd.center.y
      ctx.page.drawLine({
        start: { x: xPt(cx - half), y: yPt(ctx.sheet, cy) },
        end: { x: xPt(cx + half), y: yPt(ctx.sheet, cy) },
        thickness,
        color: rgb(0, 0, 0),
      })
      ctx.page.drawLine({
        start: { x: xPt(cx), y: yPt(ctx.sheet, cy - half) },
        end: { x: xPt(cx), y: yPt(ctx.sheet, cy + half) },
        thickness,
        color: rgb(0, 0, 0),
      })
      return
    }
    case 'ruler': {
      const y = yPt(ctx.sheet, cmd.start.y)
      const thickness = mmToPt(cmd.widthMm)
      ctx.page.drawLine({
        start: { x: xPt(cmd.start.x), y },
        end: { x: xPt(cmd.start.x + cmd.lengthMm), y },
        thickness,
        color: rgb(0, 0, 0),
      })
      for (const tickX of [cmd.start.x, cmd.start.x + cmd.lengthMm]) {
        ctx.page.drawLine({
          start: { x: xPt(tickX), y: y - mmToPt(2) },
          end: { x: xPt(tickX), y: y + mmToPt(2) },
          thickness,
          color: rgb(0, 0, 0),
        })
      }
      ctx.page.drawText(`${cmd.lengthMm} mm`, {
        x: xPt(cmd.start.x + cmd.lengthMm / 2 - 5),
        y: y + mmToPt(2.5),
        size: mmToPt(2.6),
        font: ctx.font,
        color: rgb(0, 0, 0),
      })
      return
    }
    case 'text':
      drawText(ctx, cmd)
      return
    case 'image':
      await drawImageCommand(ctx, cmd)
      return
  }
}

/** Renderiza páginas de comandos en un PDF con tamaño de hoja exacto en mm. */
export async function renderPages(
  pages: DrawPage[],
  sheet: SizeMm,
  assets: AssetMap = new Map(),
): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const imageCache = new Map<string, PDFImage>()

  for (const drawPage of pages) {
    const page = doc.addPage([mmToPt(sheet.width), mmToPt(sheet.height)])
    const ctx: PdfContext = { page, sheet, font, assets, imageCache }
    for (const cmd of drawPage.commands) {
      await drawCommand(ctx, cmd)
    }
  }
  return doc.save()
}

export async function calibrationPdf(params: {
  sheet: SizeMm
  mode: DuplexMode
  savedOffset?: CalibrationOffset | null
}): Promise<Uint8Array> {
  const pages = calibrationPages(params.sheet, params.mode, params.savedOffset ?? null)
  return renderPages(pages, params.sheet)
}

export interface ProductionPdfParams {
  layout: SheetLayout
  mode: DuplexMode
  offset: OffsetMm
  cardFlip: CardFlip
  cards: ProductionCard[]
  assets: AssetMap
  imageFit?: ImageFit
}

export async function productionPdf(params: ProductionPdfParams): Promise<Uint8Array> {
  const { front, back } = productionPages(params)
  return renderPages([front, back], params.layout.sheet, params.assets)
}
