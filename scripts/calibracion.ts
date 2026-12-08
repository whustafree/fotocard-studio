/**
 * Genera la hoja de calibración en PDF.
 * Uso: npm run calibracion -- [long|short|none] [a4|letter] [ruta-salida.pdf]
 */
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { calibrationPdf } from '../src/core/export/pdf'
import { defaultDuplexMode, type RefeedEdge } from '../src/core/registration/duplex'
import { A4_MM, LETTER_MM } from '../src/core/units'

const validEdges: RefeedEdge[] = ['long', 'short', 'none']
const edge = (process.argv[2] ?? 'long') as RefeedEdge
if (!validEdges.includes(edge)) {
  console.error('Uso: npm run calibracion -- [long|short|none] [a4|letter] [ruta-salida.pdf]')
  process.exit(1)
}

const sheet = process.argv[3] === 'letter' ? LETTER_MM : A4_MM
const out = resolve(process.argv[4] ?? 'calibracion.pdf')
const bytes = await calibrationPdf({ sheet, mode: defaultDuplexMode(edge), savedOffset: null })
await writeFile(out, bytes)

console.log(`PDF generado: ${out}`)
console.log(`Hoja ${sheet.width}×${sheet.height} mm · re-alimentación borde ${edge}`)
console.log('Imprime al 100% (sin "ajustar a página"): primero el frente y luego el reverso re-alimentando la hoja.')
