import { useState } from 'react'
import { SheetSvg } from '../components/sheet/SheetSvg'
import { NumberField } from '../components/ui/NumberField'
import { calibrationPages } from '../core/export/drawCommands'
import { calibrationPdf } from '../core/export/pdf'
import { validateOffset } from '../core/registration/calibration'
import { backFaceOffset, type OffsetMm } from '../core/registration/compensate'
import { defaultDuplexMode, type RefeedEdge } from '../core/registration/duplex'
import { A4_MM } from '../core/units'
import { saveBytes } from '../lib/saveBytes'

interface CalibrationPageProps {
  edge: RefeedEdge
  onEdgeChange: (edge: RefeedEdge) => void
  offset: OffsetMm
  onOffsetChange: (offset: OffsetMm) => void
}

type FaceView = 'front' | 'back' | 'overlay'

const EDGE_LABELS: Record<RefeedEdge, { title: string; hint: string }> = {
  long: {
    title: 'Borde largo (recomendado)',
    hint: 'La hoja se voltea por el lado largo: el reverso se espeja en horizontal.',
  },
  short: {
    title: 'Borde corto',
    hint: 'La hoja se voltea por el lado corto: el reverso se espeja en vertical.',
  },
  none: {
    title: 'Sin volteo',
    hint: 'El reverso se imprime en la misma orientación (impresión por las dos caras sin girar).',
  },
}

export function CalibrationPage({
  edge,
  onEdgeChange,
  offset,
  onOffsetChange,
}: CalibrationPageProps) {
  const [face, setFace] = useState<FaceView>('overlay')
  const [saving, setSaving] = useState(false)
  const [savedPath, setSavedPath] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const mode = defaultDuplexMode(edge)
  const sheet = A4_MM
  const pages = calibrationPages(sheet, mode)
  const visiblePages =
    face === 'front' ? [pages[0]!] : face === 'back' ? [pages[1]!] : pages
  const k = backFaceOffset(mode, offset)

  const updateOffset = (patch: Partial<OffsetMm>) => {
    const next = { ...offset, ...patch }
    try {
      validateOffset(next)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
    onOffsetChange(next)
  }

  const handleSave = async () => {
    setSaving(true)
    setSavedPath(null)
    try {
      // La hoja de calibración se genera SIEMPRE sin compensación guardada.
      const bytes = await calibrationPdf({ sheet, mode, savedOffset: null })
      const path = await saveBytes(`calibracion-${edge}.pdf`, bytes)
      setSavedPath(path)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-grid">
      <section className="panel">
        <h2>Paso 1 · Cómo re-alimentas la hoja</h2>
        <div className="edge-options">
          {(Object.keys(EDGE_LABELS) as RefeedEdge[]).map((value) => (
            <label key={value} className={edge === value ? 'edge-option active' : 'edge-option'}>
              <input
                type="radio"
                name="refeed-edge"
                checked={edge === value}
                onChange={() => onEdgeChange(value)}
              />
              <span className="edge-title">{EDGE_LABELS[value].title}</span>
              <span className="edge-hint">{EDGE_LABELS[value].hint}</span>
            </label>
          ))}
        </div>

        <h2>Paso 2 · Imprime la hoja de calibración</h2>
        <ul className="checklist">
          <li>Papel normal, misma tanda de papel que usarás para tus fotocards.</li>
          <li>Escala <strong>100%</strong>: desactiva «Ajustar a la página» en el diálogo de impresión.</li>
          <li>Imprime la página 1 (frente), re-alimenta la hoja e imprime la página 2 (reverso).</li>
        </ul>
        <div className="actions">
          <button type="button" className="primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Generando…' : 'Guardar PDF de calibración'}
          </button>
          {savedPath && <span className="ok">Guardado en {savedPath}</span>}
        </div>

        <h2>Paso 3 · Mide el desplazamiento</h2>
        <p className="hint">
          Mira la hoja contra una ventana o luz. Alinea las cruces del frente con las del
          reverso. <strong>dx</strong> positivo = el reverso está a la derecha;{' '}
          <strong>dy</strong> positivo = está más abajo.
        </p>
        <div className="fields">
          <NumberField label="Desplazamiento dx" value={offset.dx} onChange={(dx) => updateOffset({ dx })} />
          <NumberField label="Desplazamiento dy" value={offset.dy} onChange={(dy) => updateOffset({ dy })} />
        </div>
        {error && <p className="error">{error}</p>}

        <h2>Paso 4 · Compensación aplicada al reverso</h2>
        <p className="hint">
          Corrección en el archivo del reverso: <strong>Kx = {k.x.toFixed(2)} mm</strong> ·{' '}
          <strong>Ky = {k.y.toFixed(2)} mm</strong>
          {mode.mirrorH || mode.mirrorV
            ? ' (el signo se invierte en el eje espejado).'
            : ''}
        </p>
        <p className="hint">
          Esta compensación se aplica al generar la hoja de impresión. La hoja de calibración
          nunca la aplica, para poder medir el error real.
        </p>
      </section>

      <section className="panel preview-panel">
        <div className="preview-header">
          <h2>Vista de la hoja de calibración</h2>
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
        </div>
        <SheetSvg
          sheet={sheet}
          pages={visiblePages}
          assetUrls={new Map()}
          label="Hoja de calibración A4"
        />
        <p className="hint">
          En «Superponer», el reverso se muestra al 55%: las cruces deben coincidir si dx y dy
          son correctos.
        </p>
      </section>
    </div>
  )
}
