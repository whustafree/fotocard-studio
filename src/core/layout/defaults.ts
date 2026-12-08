import type { SizeMm } from '../model/types'
import { A4_MM, BLEED_MM, CARD_MM, SAFE_INSET_MM } from '../units'
import type { SheetLayout } from './types'

/** Layout por defecto: tarjeta K-pop 54×86 con sangrado y zona segura de 3 mm. */
export function defaultLayout(sheet: SizeMm = A4_MM): SheetLayout {
  return {
    sheet,
    orientation: 'portrait',
    marginTop: 10,
    marginRight: 10,
    marginBottom: 10,
    marginLeft: 10,
    gapX: 4,
    gapY: 4,
    cardSize: CARD_MM,
    bleed: BLEED_MM,
    safeInset: SAFE_INSET_MM,
    cropMarks: true,
    registrationMarks: true,
  }
}
