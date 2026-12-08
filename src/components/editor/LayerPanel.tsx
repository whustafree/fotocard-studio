import type { Layer } from '../../core/model/layers'

interface LayerPanelProps {
  layers: Layer[]
  selectedId: string | null
  onSelect: (id: string) => void
  onMove: (id: string, direction: 'up' | 'down') => void
  onToggleVisibility: (id: string) => void
  onToggleLock: (id: string) => void
  onRemove: (id: string) => void
  onAdd: (kind: 'image' | 'text' | 'shape') => void
}

export function LayerPanel({
  layers,
  selectedId,
  onSelect,
  onMove,
  onToggleVisibility,
  onToggleLock,
  onRemove,
  onAdd,
}: LayerPanelProps) {
  return (
    <div className="layer-panel">
      <div className="layer-add">
        <button type="button" onClick={() => onAdd('image')}>
          + Imagen
        </button>
        <button type="button" onClick={() => onAdd('text')}>
          + Texto
        </button>
        <button type="button" onClick={() => onAdd('shape')}>
          + Forma
        </button>
      </div>
      {layers.length === 0 ? (
        <p className="hint">Sin capas. Añade una o aplica una plantilla.</p>
      ) : (
        <ul className="layer-list">
          {[...layers].reverse().map((layer) => (
            <li
              key={layer.id}
              className={layer.id === selectedId ? 'layer-row selected' : 'layer-row'}
            >
              <button
                type="button"
                className="layer-name"
                onClick={() => onSelect(layer.id)}
                aria-label={`Seleccionar ${layer.name}`}
              >
                {layer.name}
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => onToggleVisibility(layer.id)}
                aria-label={layer.visible ? `Ocultar ${layer.name}` : `Mostrar ${layer.name}`}
                title={layer.visible ? 'Ocultar' : 'Mostrar'}
              >
                {layer.visible ? '◉' : '○'}
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => onToggleLock(layer.id)}
                aria-label={layer.locked ? `Desbloquear ${layer.name}` : `Bloquear ${layer.name}`}
                title={layer.locked ? 'Desbloquear' : 'Bloquear'}
              >
                {layer.locked ? '🔒' : '🔓'}
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => onMove(layer.id, 'up')}
                aria-label={`Subir ${layer.name}`}
                title="Subir"
              >
                ↑
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => onMove(layer.id, 'down')}
                aria-label={`Bajar ${layer.name}`}
                title="Bajar"
              >
                ↓
              </button>
              <button
                type="button"
                className="icon-button danger"
                onClick={() => onRemove(layer.id)}
                aria-label={`Eliminar ${layer.name}`}
                title="Eliminar"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
