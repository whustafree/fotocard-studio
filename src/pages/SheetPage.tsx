import { useState } from 'react'
import { SheetSvg } from '../components/sheet/SheetSvg'
import { NumberField } from '../components/ui/NumberField'
import { productionPages, type DrawPage } from '../core/export/drawCommands'
import { productionPdf, type PdfAsset } from '../core/export/pdf'
import type { ImageFit } from '../core/geometry/fit'
import { computeCells } from '../core/layout/computeCells'
import { defaultLayout } from '../core/layout/defaults'
import type { Cell, SheetLayout } from '../core/layout/types'
import type { CardFlip, OffsetMm } from '../core/registration/compensate'
import { defaultDuplexMode, type RefeedEdge } from '../core/registration/duplex'
import { A4_MM, LETTER_MM } from '../core/units'
import { loadAsset, type LoadedAsset } from '../lib/assets'
import { saveBytes } from '../lib/saveBytes'

interface SheetPageProps {
  edge: RefeedEdge
  offset: OffsetMm
  cardFlip: CardFlip
  onCardFlipChange: (flip: CardFlip) => void
}

type Side = 'front' | 'back'
type FaceView = 'front' | 'back' | 'overlay'

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export function SheetPage({ edge, offset, cardFlip, onCardFlipChange }: SheetPageProps) {
  const [layout, setLayout] = useState<SheetLayout>(() => defaultLayout(A4_MM))
  const [fronts, setFronts] = useState<Map<number, LoadedAsset>>(new Map())
  const [backs, setBacks] = useState<Map<number, LoadedAsset>>(new Map())
  const [face, setFace] = useState<FaceView>('overlay')
  const [imageFit, setImageFit] = useState<ImageFit>('cover')
  const [realSize, setRealSize] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [savedPath, setSavedPath] = useState<string | null>(null)

  const mode = defaultDuplexMode(edge)

  let cells: Cell[] = []
  let layoutError: string | null = null
  try {
    cells = computeCells(layout)
  } catch (e) {
    layoutError = messageOf(e)
  }

  const cards = cells.map((_, i) => ({
    ...(fronts.has(i) ? { frontAssetId: `front-${i}` } : {}),
    ...(backs.has(i) ? { backAssetId: `back-${i}` } : {}),
  }))

  let pages: DrawPage[] = []
  if (!layoutError) {
    try {
      const { front, back } = productionPages({
        layout,
        mode,
        offset,
        cardFlip,
        cards,
        imageFit,
      })
      pages = [front, back]
    } catch (e) {
      layoutError = messageOf(e)
    }
  }
  const visiblePages =
    face === 'front' ? pages.slice(0, 1) : face === 'back' ? pages.slice(1) : pages

  const assetUrls = new Map<string, string>()
  fronts.forEach((asset, i) => assetUrls.set(`front-${i}`, asset.url))
  backs.forEach((asset, i) => assetUrls.set(`back-${i}`, asset.url))

  const update = (patch: Partial<SheetLayout>) => setLayout((prev) => ({ ...prev, ...patch }))
  const setMargin = (margin: number) =>
    update({ marginTop: margin, marginRight: margin, marginBottom: margin, marginLeft: margin })
  const setGap = (gap: number) => update({ gapX: gap, gapY: gap })

  const handleFile = async (side: Side, index: number, file: File | undefined) => {
    if (!file) return
    try {
      const asset = await loadAsset(file)
      const setter = side === 'front' ? setFronts : setBacks
      setter((prev) => new Map(prev).set(index, asset))
      setError(null)
    } catch (e) {
      setError(messageOf(e))
    }
  }

  const removeAsset = (side: Side, index: number) => {
    const setter = side === 'front' ? setFronts : setBacks
    setter((prev) => {
      const next = new Map(prev)
      next.delete(index)
      return next
    })
  }

  const handleExport = async () => {
    setSaving(true)
    setSavedPath(null)
    try {
      const assets = new Map<string, PdfAsset>()
      fronts.forEach((a, i) => assets.set(`front-${i}`, { bytes: a.bytes, mime: a.mime }))
      backs.forEach((a, i) => assets.set(`back-${i}`, { bytes: a.bytes, mime: a.mime }))
      const bytes = await productionPdf({ layout, mode, offset, cardFlip, cards, assets, imageFit })
      setSavedPath(await saveBytes('atlas-fotocards.pdf', bytes))
      setError(null)
    } catch (e) {
      setError(messageOf(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-grid">
      <section className="panel">
        <h2>Configuración de la hoja</h2>
        <div className="fields">
          <label className="number-field">
            <span className="number-field-label">Papel</span>
            <select
              value={layout.sheet === LETTER_MM ? 'letter' : 'a4'}
              onChange={(e) =>
                update({ sheet: e.target.value === 'letter' ? LETTER_MM : A4_MM })
              }
            >
              <option value="a4">A4 (210×297)</option>
              <option value="letter">Letter (215.9×279.4)</option>
            </select>
          </label>
          <NumberField label="Margen" value={layout.marginTop} onChange={setMargin} min={0} />
          <NumberField label="Separación" value={layout.gapX} onChange={setGap} min={0} />
          <NumberField label="Sangrado" value={layout.bleed} onChange={(bleed) => update({ bleed })} min={0} />
          <NumberField
            label="Zona segura"
            value={layout.safeInset}
            onChange={(safeInset) => update({ safeInset })}
            min={0}
          />
          <label className="number-field">
            <span className="number-field-label">Ajuste de imagen</span>
            <select
              value={imageFit}
              onChange={(e) => setImageFit(e.target.value as ImageFit)}
            >
              <option value="cover">Cubrir (recorta, no deforma)</option>
              <option value="contain">Contener (puede dejar franjas)</option>
              <option value="stretch">Estirar (deforma)</option>
            </select>
          </label>
          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={layout.cropMarks}
              onChange={(e) => update({ cropMarks: e.target.checked })}
            />
            Marcas de corte
          </label>
          <label className="number-field">
            <span className="number-field-label">Giro de la tarjeta</span>
            <select
              value={cardFlip}
              onChange={(e) => onCardFlipChange(e.target.value as CardFlip)}
            >
              <option value="horizontal">Horizontal (como una página)</option>
              <option value="vertical">Vertical (como un calendario)</option>
            </select>
          </label>
        </div>
        <p className="hint">
          Re-alimentación: <strong>borde {edge === 'none' ? 'sin giro' : edge === 'long' ? 'largo' : 'corto'}</strong> ·
          compensación dx={offset.dx} dy={offset.dy} mm · {cells.length} tarjeta(s) por hoja.
        </p>
        {layoutError && <p className="error">{layoutError}</p>}

        <h2>Imágenes por tarjeta</h2>
        <div className="card-list">
          {cells.map((cell, i) => (
            <div key={cell.index} className="card-row">
              <span className="card-index">{i + 1}</span>
              {(['front', 'back'] as Side[]).map((side) => {
                const asset = (side === 'front' ? fronts : backs).get(i)
                return (
                  <div key={side} className="card-slot">
                    <label className="file-button">
                      {asset ? asset.fileName : side === 'front' ? 'Frente…' : 'Reverso…'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg"
                        onChange={(e) => void handleFile(side, i, e.target.files?.[0])}
                      />
                    </label>
                    {asset && (
                      <button type="button" className="link" onClick={() => removeAsset(side, i)}>
                        Quitar
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </section>

      <section className="panel preview-panel">
        <div className="preview-header">
          <h2>Vista previa</h2>
          <div className="preview-controls">
            <div className="segmented" role="group" aria-label="Cara a mostrar">
              {(['front', 'back', 'overlay'] as FaceView[]).map((value) => (
                <button
                  key={value}
                  type="button"
                  className={face === value ? 'active' : ''}
                  onClick={() => setFace(value)}
                >
                  {value === 'front' ? 'Frente' : value === 'back' ? 'Reverso' : 'Superponer'}
                </button>
              ))}
            </div>
            <label className="checkbox-field inline">
              <input
                type="checkbox"
                checked={realSize}
                onChange={(e) => setRealSize(e.target.checked)}
              />
              Tamaño real
            </label>
          </div>
        </div>
        <SheetSvg
          sheet={layout.sheet}
          pages={visiblePages}
          assetUrls={assetUrls}
          label="Hoja de impresión"
          realSize={realSize}
        />
        <div className="actions">
          <button type="button" className="primary" onClick={handleExport} disabled={saving || Boolean(layoutError)}>
            {saving ? 'Generando…' : 'Guardar PDF de impresión'}
          </button>
          {savedPath && <span className="ok">Guardado en {savedPath}</span>}
        </div>
        {error && <p className="error">{error}</p>}
        <p className="hint">
          Imprime el PDF al 100%, sin «Ajustar a la página». La página 1 es el frente y la 2 el
          reverso, ya compensado y espejado según el modo elegido.
        </p>
      </section>
    </div>
  )
}
