/**
 * Genera el atlas de impresión (frente + reverso) a partir de carpetas de imágenes.
 * Uso: npm run atlas -- <carpeta-frentes> [carpeta-reversos] [long|short|none] [dx] [dy]
 * Ejemplo: npm run atlas -- ./fotos/frentes ./fotos/reversos long 0.8 -0.4
 */
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { productionPdf, type PdfAsset } from '../src/core/export/pdf'
import { defaultLayout } from '../src/core/layout/defaults'
import { defaultDuplexMode, type RefeedEdge } from '../src/core/registration/duplex'
import { A4_MM } from '../src/core/units'

const [frontDirArg, backDirArg, edgeArg, dxArg, dyArg] = process.argv.slice(2)
if (!frontDirArg) {
  console.error(
    'Uso: npm run atlas -- <carpeta-frentes> [carpeta-reversos] [long|short|none] [dx] [dy]',
  )
  process.exit(1)
}

const edge = (edgeArg ?? 'long') as RefeedEdge
if (!['long', 'short', 'none'].includes(edge)) {
  console.error(`Borde inválido: ${edge}. Usa long, short o none.`)
  process.exit(1)
}
const offset = { dx: Number(dxArg ?? 0), dy: Number(dyArg ?? 0) }
if (!Number.isFinite(offset.dx) || !Number.isFinite(offset.dy)) {
  console.error('El desplazamiento dx/dy debe ser numérico (mm).')
  process.exit(1)
}

const mimeOf = (file: string): PdfAsset['mime'] =>
  file.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg'

async function listImages(dir: string): Promise<string[]> {
  const entries = await readdir(dir)
  return entries.filter((f) => /\.(png|jpe?g)$/i.test(f)).sort()
}

const fronts = await listImages(frontDirArg)
if (fronts.length === 0) {
  console.error(`No hay imágenes PNG/JPG en ${frontDirArg}`)
  process.exit(1)
}
const backs = backDirArg ? await listImages(backDirArg) : []

const assets = new Map<string, PdfAsset>()
const cards: Array<{ frontAssetId: string; backAssetId?: string }> = []

for (const [i, file] of fronts.entries()) {
  const frontId = `front-${i}`
  assets.set(frontId, { bytes: await readFile(join(frontDirArg, file)), mime: mimeOf(file) })
  const backFile = backs[i]
  let backId: string | undefined
  if (backDirArg && backFile) {
    backId = `back-${i}`
    assets.set(backId, {
      bytes: await readFile(join(backDirArg, backFile)),
      mime: mimeOf(backFile),
    })
  }
  cards.push({ frontAssetId: frontId, ...(backId ? { backAssetId: backId } : {}) })
}

const out = resolve('atlas.pdf')
const bytes = await productionPdf({
  layout: defaultLayout(A4_MM),
  mode: defaultDuplexMode(edge),
  offset,
  cardFlip: 'horizontal',
  cards,
  assets,
})
await writeFile(out, bytes)

console.log(`Atlas generado: ${out}`)
console.log(
  `${cards.length} tarjeta(s) · borde ${edge} · compensación dx=${offset.dx} dy=${offset.dy} mm`,
)
