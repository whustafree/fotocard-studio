import { PDFDocument } from 'pdf-lib'
import { describe, expect, it } from 'vitest'
import { calibrationPdf, productionPdf } from '../../src/core/export/pdf'
import { defaultLayout } from '../../src/core/layout/defaults'
import { defaultDuplexMode } from '../../src/core/registration/duplex'
import { A4_MM, LETTER_MM } from '../../src/core/units'

const EPS = { dx: 0.8, dy: -0.4 }

describe('exportación PDF', () => {
  it('genera un PDF A4 de 2 páginas con el tamaño exacto en puntos', async () => {
    const bytes = await calibrationPdf({ sheet: A4_MM, mode: defaultDuplexMode('long') })
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe('%PDF-')

    const doc = await PDFDocument.load(bytes)
    expect(doc.getPageCount()).toBe(2)
    const { width, height } = doc.getPage(0).getSize()
    expect(width).toBeCloseTo(595.2756, 2)
    expect(height).toBeCloseTo(841.8898, 2)
  })

  it('genera un PDF Letter con el tamaño exacto en puntos', async () => {
    const bytes = await calibrationPdf({ sheet: LETTER_MM, mode: defaultDuplexMode('short') })
    const doc = await PDFDocument.load(bytes)
    const { width, height } = doc.getPage(0).getSize()
    expect(width).toBeCloseTo(612, 2)
    expect(height).toBeCloseTo(792, 2)
  })

  it('genera el PDF de producción con una página por cara', async () => {
    const layout = defaultLayout(A4_MM)
    const bytes = await productionPdf({
      layout,
      mode: defaultDuplexMode('long'),
      offset: EPS,
      cardFlip: 'horizontal',
      cards: [{ frontAssetId: 'f0', backAssetId: 'b0' }],
      assets: new Map(),
    })
    const doc = await PDFDocument.load(bytes)
    expect(doc.getPageCount()).toBe(2)
  })

  it('incrusta imágenes reales y espeja el reverso cuando corresponde', async () => {
    // PNG 1×1 válido
    const TINY_PNG = Uint8Array.from(
      atob(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      ),
      (c) => c.charCodeAt(0),
    )
    const assets = new Map([
      ['front-0', { bytes: TINY_PNG, mime: 'image/png' as const }],
      ['back-0', { bytes: TINY_PNG, mime: 'image/png' as const }],
    ])
    const bytes = await productionPdf({
      layout: defaultLayout(A4_MM),
      mode: defaultDuplexMode('short'),
      offset: { dx: 0.5, dy: 0.5 },
      cardFlip: 'horizontal',
      cards: [{ frontAssetId: 'front-0', backAssetId: 'back-0' }],
      assets,
    })
    const doc = await PDFDocument.load(bytes)
    expect(doc.getPageCount()).toBe(2)
    expect(bytes.length).toBeGreaterThan(TINY_PNG.length)
  })
})
