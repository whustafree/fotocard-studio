import { useRef, useState } from 'react'
import { CardCanvas, type CardCanvasHandle } from '../components/editor/CardCanvas'
import { LayerPanel } from '../components/editor/LayerPanel'
import { PropertiesPanel } from '../components/editor/PropertiesPanel'
import { TemplatePicker } from '../components/editor/TemplatePicker'
import {
  addLayer,
  createImageLayer,
  createShapeLayer,
  createTextLayer,
  moveLayer,
  removeLayer,
  toggleLayerLock,
  toggleLayerVisibility,
  updateLayerById,
  type Layer,
} from '../core/model/layers'
import {
  parseProject,
  serializeProject,
  createProject,
  type CardDesign,
} from '../core/model/project'
import { applyTemplate, type CardTemplate } from '../core/model/templates'
import { loadAsset, type LoadedAsset } from '../lib/assets'
import { dataUrlToBytes, saveBytes, textToBytes } from '../lib/saveBytes'

type Face = 'front' | 'back'

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export function EditorPage() {
  const [design, setDesign] = useState<CardDesign>(() => ({
    id: crypto.randomUUID(),
    name: 'Tarjeta 1',
    front: [],
    back: [],
  }))
  const [face, setFace] = useState<Face>('front')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [asset, setAsset] = useState<LoadedAsset | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [savedPath, setSavedPath] = useState<string | null>(null)
  const canvasRef = useRef<CardCanvasHandle>(null)

  const layers = face === 'front' ? design.front : design.back
  const setLayers = (next: Layer[]) => setDesign((prev) => ({ ...prev, [face]: next }))
  const selectedLayer = layers.find((l) => l.id === selectedId) ?? null

  const assetUrls = new Map<string, string>()
  if (asset) assetUrls.set('foto', asset.url)

  const handleChange = (id: string, patch: Partial<Layer>) =>
    setLayers(updateLayerById(layers, id, patch))

  const handleAdd = (kind: 'image' | 'text' | 'shape') => {
    const layer =
      kind === 'image'
        ? createImageLayer({ assetId: asset ? 'foto' : null })
        : kind === 'text'
          ? createTextLayer({ text: 'Texto' })
          : createShapeLayer({ shape: 'rect' })
    setLayers(addLayer(layers, layer))
    setSelectedId(layer.id)
  }

  const handleTemplate = (template: CardTemplate) => {
    setLayers(applyTemplate(template, asset ? 'foto' : null))
    setSelectedId(null)
  }

  const handleAssetFile = async (file: File | undefined) => {
    if (!file) return
    try {
      setAsset(await loadAsset(file))
      setError(null)
    } catch (e) {
      setError(messageOf(e))
    }
  }

  const handleExportPng = async () => {
    try {
      const dataUrl = canvasRef.current?.exportPng()
      if (!dataUrl) {
        setError('El lienzo no está listo para exportar')
        return
      }
      setSavedPath(await saveBytes('tarjeta.png', dataUrlToBytes(dataUrl), 'image/png'))
      setError(null)
    } catch (e) {
      setError(messageOf(e))
    }
  }

  const handleSaveProject = async () => {
    try {
      const project = { ...createProject('Mi set'), cards: [design] }
      setSavedPath(
        await saveBytes(
          'proyecto.fcard.json',
          textToBytes(serializeProject(project)),
          'application/json',
        ),
      )
      setError(null)
    } catch (e) {
      setError(messageOf(e))
    }
  }

  const handleLoadProject = async (file: File | undefined) => {
    if (!file) return
    try {
      const project = parseProject(await file.text())
      const card = project.cards[0]
      if (!card) throw new Error('El proyecto no tiene tarjetas')
      setDesign(card)
      setSelectedId(null)
      setError(null)
    } catch (e) {
      setError(messageOf(e))
    }
  }

  return (
    <div className="editor-grid">
      <section className="panel">
        <h2>Plantillas</h2>
        <TemplatePicker onApply={handleTemplate} />

        <h2>Foto base</h2>
        <label className="file-button wide">
          {asset ? asset.fileName : 'Elegir imagen…'}
          <input
            type="file"
            accept="image/png,image/jpeg"
            onChange={(e) => void handleAssetFile(e.target.files?.[0])}
          />
        </label>

        <h2>Capas</h2>
        <LayerPanel
          layers={layers}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onMove={(id, direction) => setLayers(moveLayer(layers, id, direction))}
          onToggleVisibility={(id) => setLayers(toggleLayerVisibility(layers, id))}
          onToggleLock={(id) => setLayers(toggleLayerLock(layers, id))}
          onRemove={(id) => {
            setLayers(removeLayer(layers, id))
            if (selectedId === id) setSelectedId(null)
          }}
          onAdd={handleAdd}
        />

        <h2>Proyecto</h2>
        <div className="actions">
          <button type="button" onClick={handleSaveProject}>
            Guardar proyecto
          </button>
          <label className="file-button wide">
            Abrir proyecto…
            <input
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleLoadProject(e.target.files?.[0])}
            />
          </label>
        </div>
      </section>

      <section className="panel canvas-panel">
        <div className="preview-header">
          <h2>Lienzo</h2>
          <div className="segmented" role="group" aria-label="Cara de la tarjeta">
            <button
              type="button"
              className={face === 'front' ? 'active' : ''}
              onClick={() => {
                setFace('front')
                setSelectedId(null)
              }}
            >
              Frente
            </button>
            <button
              type="button"
              className={face === 'back' ? 'active' : ''}
              onClick={() => {
                setFace('back')
                setSelectedId(null)
              }}
            >
              Reverso
            </button>
          </div>
        </div>
        <CardCanvas
          layers={layers}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onChange={handleChange}
          assetUrls={assetUrls}
          canvasRef={canvasRef}
        />
        <div className="actions">
          <button type="button" className="primary" onClick={handleExportPng}>
            Exportar tarjeta PNG (300 DPI)
          </button>
          {savedPath && <span className="ok">Guardado en {savedPath}</span>}
        </div>
        {error && <p className="error">{error}</p>}
        <p className="hint">
          El PNG a 300 DPI puedes cargarlo en «Hoja de impresión» como frente o reverso de una
          tarjeta.
        </p>
      </section>

      <section className="panel">
        <h2>Propiedades</h2>
        <PropertiesPanel layer={selectedLayer} onChange={handleChange} />
      </section>
    </div>
  )
}
