import { describe, expect, it } from 'vitest'
import {
  calibrationPages,
  productionPages,
  type DrawCommand,
} from '../../src/core/export/drawCommands'
import { defaultLayout } from '../../src/core/layout/defaults'
import { sheetPointForPrinterPoint } from '../../src/core/registration/compensate'
import { defaultDuplexMode } from '../../src/core/registration/duplex'
import { computeCells } from '../../src/core/layout/computeCells'
import { A4_MM } from '../../src/core/units'

const EPS = { dx: 0.8, dy: -0.4 }

function crosses(cmds: DrawCommand[]) {
  return cmds.filter((c): c is Extract<DrawCommand, { kind: 'cross' }> => c.kind === 'cross')
}

function images(cmds: DrawCommand[]) {
  return cmds.filter((c): c is Extract<DrawCommand, { kind: 'image' }> => c.kind === 'image')
}

describe('comandos de dibujo', () => {
  it('la hoja de calibración tiene 2 páginas con 9 cruces cada una', () => {
    const pages = calibrationPages(A4_MM, defaultDuplexMode('long'))
    expect(pages).toHaveLength(2)
    expect(crosses(pages[0]!.commands)).toHaveLength(9)
    expect(crosses(pages[1]!.commands)).toHaveLength(9)
  })

  it('el reverso de calibración espeja las cruces', () => {
    const pages = calibrationPages(A4_MM, defaultDuplexMode('long'))
    const front = crosses(pages[0]!.commands)
    const back = crosses(pages[1]!.commands)
    front.forEach((f, i) => {
      const b = back[i]!
      expect(b.center.x).toBeCloseTo(A4_MM.width - f.center.x, 6)
      expect(b.center.y).toBeCloseTo(f.center.y, 6)
    })
  })

  it('incluye la regla de 100 mm y el aviso de escala 100%', () => {
    const [front] = calibrationPages(A4_MM, defaultDuplexMode('long'))
    const texts = front!.commands
      .filter((c): c is Extract<DrawCommand, { kind: 'text' }> => c.kind === 'text')
      .map((c) => c.text)
    expect(texts.some((t) => /100\s*%/.test(t))).toBe(true)

    const ruler = front!.commands.find(
      (c): c is Extract<DrawCommand, { kind: 'ruler' }> => c.kind === 'ruler',
    )
    expect(ruler?.lengthMm).toBe(100)
  })

  it('genera imágenes por celda en ambas caras de producción', () => {
    const layout = defaultLayout(A4_MM)
    const cells = computeCells(layout)
    const cards = cells.map((_, i) => ({ frontAssetId: `f${i}`, backAssetId: `b${i}` }))
    const pages = productionPages({
      layout,
      mode: defaultDuplexMode('long'),
      offset: EPS,
      cardFlip: 'horizontal',
      cards,
    })
    expect(images(pages.front.commands)).toHaveLength(6)
    expect(images(pages.back.commands)).toHaveLength(6)
  })

  it('el reverso de producción cae físicamente sobre el frente', () => {
    const layout = defaultLayout(A4_MM)
    const mode = defaultDuplexMode('long')
    const pages = productionPages({
      layout,
      mode,
      offset: EPS,
      cardFlip: 'horizontal',
      cards: [{ frontAssetId: 'f0', backAssetId: 'b0' }],
    })
    const frontImg = images(pages.front.commands)[0]!
    const backImg = images(pages.back.commands)[0]!

    const p1 = sheetPointForPrinterPoint({ x: backImg.rect.x, y: backImg.rect.y }, mode, A4_MM, EPS)
    const p2 = sheetPointForPrinterPoint(
      { x: backImg.rect.x + backImg.rect.width, y: backImg.rect.y + backImg.rect.height },
      mode,
      A4_MM,
      EPS,
    )
    expect(Math.min(p1.x, p2.x)).toBeCloseTo(frontImg.rect.x, 6)
    expect(Math.min(p1.y, p2.y)).toBeCloseTo(frontImg.rect.y, 6)
    expect(Math.abs(p2.x - p1.x)).toBeCloseTo(frontImg.rect.width, 6)
    expect(Math.abs(p2.y - p1.y)).toBeCloseTo(frontImg.rect.height, 6)
  })

  it('genera 8 marcas de corte por celda en cada cara', () => {
    const layout = defaultLayout(A4_MM)
    const cards = computeCells(layout).map((_, i) => ({ frontAssetId: `f${i}` }))
    const pages = productionPages({
      layout,
      mode: defaultDuplexMode('long'),
      offset: EPS,
      cardFlip: 'horizontal',
      cards,
    })
    const countLines = (cmds: DrawCommand[]) =>
      cmds.filter((c) => c.kind === 'line' && c.role === 'crop').length
    expect(countLines(pages.front.commands)).toBe(6 * 8)
    expect(countLines(pages.back.commands)).toBe(6 * 8)
  })

  it('deja celdas vacías si no hay tarjetas', () => {
    const pages = productionPages({
      layout: defaultLayout(A4_MM),
      mode: defaultDuplexMode('long'),
      offset: EPS,
      cardFlip: 'horizontal',
      cards: [],
    })
    expect(images(pages.front.commands)).toHaveLength(0)
    expect(images(pages.back.commands)).toHaveLength(0)
  })

  it('omite las marcas de corte si están desactivadas', () => {
    const pages = productionPages({
      layout: { ...defaultLayout(A4_MM), cropMarks: false },
      mode: defaultDuplexMode('long'),
      offset: EPS,
      cardFlip: 'horizontal',
      cards: [],
    })
    expect(pages.front.commands.filter((c) => c.kind === 'line')).toHaveLength(0)
    expect(pages.back.commands.filter((c) => c.kind === 'line')).toHaveLength(0)
  })
})
