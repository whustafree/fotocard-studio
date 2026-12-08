import {
  apply,
  compose,
  scale,
  translate,
  type Affine,
} from '../geometry/affine'
import type { PointMm, SizeMm } from '../model/types'
import { linearPart, mirrorSheet, type DuplexMode } from './duplex'

export interface OffsetMm {
  dx: number
  dy: number
}

/** Cómo gira la tarjeta terminada para ver su reverso. */
export type CardFlip = 'horizontal' | 'vertical'

/**
 * Compensación a aplicar en coordenadas de IMPRESORA del reverso.
 * Como M es afín con parte lineal A = diag(sx, sy):
 *   K = -A·ε  ⇒  el signo se invierte en cada eje espejado.
 */
export function backFaceOffset(mode: DuplexMode, offset: OffsetMm): PointMm {
  const { sx, sy } = linearPart(mode)
  return { x: -sx * offset.dx, y: -sy * offset.dy }
}

/** Punto del archivo del reverso que caerá físicamente en `desired` (vista de frente). */
export function printerPointForSheetPoint(
  desired: PointMm,
  mode: DuplexMode,
  sheet: SizeMm,
  offset: OffsetMm,
): PointMm {
  const k = backFaceOffset(mode, offset)
  return apply(translate(k.x, k.y), apply(mirrorSheet(mode, sheet), desired))
}

/** Verificación inversa: dónde cae físicamente un punto impreso en el reverso. */
export function sheetPointForPrinterPoint(
  printer: PointMm,
  mode: DuplexMode,
  sheet: SizeMm,
  offset: OffsetMm,
): PointMm {
  const p = apply(mirrorSheet(mode, sheet), printer)
  return { x: p.x + offset.dx, y: p.y + offset.dy }
}

/** Giro del arte del reverso dentro de su marco de contenido. */
export function cardFlipTransform(frameSize: SizeMm, flip: CardFlip): Affine {
  switch (flip) {
    case 'horizontal':
      return compose(translate(frameSize.width, 0), scale(-1, 1))
    case 'vertical':
      return compose(translate(0, frameSize.height), scale(1, -1))
  }
}

export interface CardFaceParams {
  face: 'front' | 'back'
  cellOrigin: PointMm
  /** Tamaño del marco local del contenido (arte con sangrado, o corte si no hay). */
  frameSize: SizeMm
  cardFlip: CardFlip
  mode: DuplexMode
  sheet: SizeMm
  offset: OffsetMm
}

/**
 * Transformación de coordenadas locales de la tarjeta a coordenadas de impresora.
 * Frente: PlaceCell.
 * Reverso: Translate(K) ∘ MirrorSheet ∘ PlaceCell ∘ CardFlip.
 * El orden importa: invertirlo es el bug más probable.
 */
export function cardFaceTransform(params: CardFaceParams): Affine {
  const place = translate(params.cellOrigin.x, params.cellOrigin.y)
  if (params.face === 'front') {
    return place
  }
  const k = backFaceOffset(params.mode, params.offset)
  return compose(
    translate(k.x, k.y),
    mirrorSheet(params.mode, params.sheet),
    place,
    cardFlipTransform(params.frameSize, params.cardFlip),
  )
}
