import type { Layer } from '../../core/model/layers'
import { NumberField } from '../ui/NumberField'

interface PropertiesPanelProps {
  layer: Layer | null
  onChange: (id: string, patch: Partial<Layer>) => void
}

export function PropertiesPanel({ layer, onChange }: PropertiesPanelProps) {
  if (!layer) {
    return <p className="hint">Selecciona una capa para editar sus propiedades.</p>
  }

  return (
    <div className="properties">
      <h3>{layer.name}</h3>
      <div className="fields">
        <NumberField
          label="Opacidad"
          value={layer.opacity}
          step={0.1}
          min={0}
          max={1}
          suffix=""
          onChange={(opacity) =>
            onChange(layer.id, { opacity: Math.min(1, Math.max(0, opacity)) })
          }
        />
        <NumberField
          label="Rotación"
          value={layer.rotation}
          step={1}
          suffix="°"
          onChange={(rotation) => onChange(layer.id, { rotation })}
        />
        {layer.type === 'text' && (
          <>
            <label className="number-field">
              <span className="number-field-label">Texto</span>
              <textarea
                value={layer.text}
                rows={2}
                onChange={(e) => onChange(layer.id, { text: e.target.value })}
              />
            </label>
            <NumberField
              label="Tamaño"
              value={layer.fontSizeMm}
              step={0.5}
              min={1}
              onChange={(fontSizeMm) => onChange(layer.id, { fontSizeMm })}
            />
            <label className="number-field">
              <span className="number-field-label">Color</span>
              <input
                type="color"
                value={layer.color}
                onChange={(e) => onChange(layer.id, { color: e.target.value })}
              />
            </label>
            <label className="number-field">
              <span className="number-field-label">Alineación</span>
              <select
                value={layer.align}
                onChange={(e) =>
                  onChange(layer.id, { align: e.target.value as 'left' | 'center' | 'right' })
                }
              >
                <option value="left">Izquierda</option>
                <option value="center">Centro</option>
                <option value="right">Derecha</option>
              </select>
            </label>
            <label className="number-field">
              <span className="number-field-label">Grosor</span>
              <select
                value={layer.weight}
                onChange={(e) => onChange(layer.id, { weight: Number(e.target.value) })}
              >
                <option value={400}>Normal</option>
                <option value={600}>Semibold</option>
                <option value={800}>Extra bold</option>
              </select>
            </label>
            <NumberField
              label="Espaciado"
              value={layer.letterSpacingMm}
              step={0.1}
              onChange={(letterSpacingMm) => onChange(layer.id, { letterSpacingMm })}
            />
          </>
        )}
        {layer.type === 'image' && (
          <>
            <NumberField
              label="Brillo"
              value={layer.filters.brightness}
              step={0.1}
              min={-1}
              max={1}
              suffix=""
              onChange={(brightness) =>
                onChange(layer.id, { filters: { ...layer.filters, brightness } })
              }
            />
            <NumberField
              label="Contraste"
              value={layer.filters.contrast}
              step={0.1}
              min={-1}
              max={1}
              suffix=""
              onChange={(contrast) =>
                onChange(layer.id, { filters: { ...layer.filters, contrast } })
              }
            />
            <NumberField
              label="Saturación"
              value={layer.filters.saturation}
              step={0.1}
              min={-1}
              max={1}
              suffix=""
              onChange={(saturation) =>
                onChange(layer.id, { filters: { ...layer.filters, saturation } })
              }
            />
            <NumberField
              label="Desenfoque"
              value={layer.filters.blurMm}
              step={0.1}
              min={0}
              onChange={(blurMm) =>
                onChange(layer.id, { filters: { ...layer.filters, blurMm } })
              }
            />
          </>
        )}
        {layer.type === 'shape' && (
          <>
            <label className="number-field">
              <span className="number-field-label">Relleno</span>
              <input
                type="color"
                value={layer.fill === 'transparent' ? '#ffffff' : layer.fill}
                onChange={(e) => onChange(layer.id, { fill: e.target.value })}
              />
            </label>
            <label className="number-field">
              <span className="number-field-label">Borde</span>
              <input
                type="color"
                value={layer.stroke}
                onChange={(e) => onChange(layer.id, { stroke: e.target.value })}
              />
            </label>
            <NumberField
              label="Grosor borde"
              value={layer.strokeWidthMm}
              step={0.1}
              min={0}
              onChange={(strokeWidthMm) => onChange(layer.id, { strokeWidthMm })}
            />
            <NumberField
              label="Radio"
              value={layer.radiusMm}
              step={0.5}
              min={0}
              onChange={(radiusMm) => onChange(layer.id, { radiusMm })}
            />
          </>
        )}
      </div>
    </div>
  )
}
