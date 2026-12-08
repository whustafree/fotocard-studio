import {
  createImageLayer,
  createShapeLayer,
  createTextLayer,
  type Layer,
} from './layers'

export interface CardTemplate {
  id: string
  name: string
  description: string
  createLayers: (assetId: string | null) => Layer[]
}

const FULL = { x: 0, y: 0, width: 60, height: 92 }

export const TEMPLATES: CardTemplate[] = [
  {
    id: 'clasica',
    name: 'Clásica',
    description: 'Foto completa, marco blanco y nombre abajo',
    createLayers: (assetId) => [
      createImageLayer({ assetId, name: 'Foto' }),
      createShapeLayer({ shape: 'rect', name: 'Marco', frame: FULL }),
      createTextLayer({
        text: 'NOMBRE',
        name: 'Nombre',
        frame: { x: 6, y: 74, width: 48, height: 10 },
      }),
    ],
  },
  {
    id: 'neon',
    name: 'Neón',
    description: 'Marco rosa neón y firma del grupo',
    createLayers: (assetId) => [
      createImageLayer({ assetId, name: 'Foto' }),
      createShapeLayer({ shape: 'rect', name: 'Marco neón', frame: FULL }),
      createTextLayer({
        text: 'BIAS',
        name: 'Firma',
        frame: { x: 6, y: 6, width: 48, height: 8 },
      }),
    ],
  },
  {
    id: 'polaroid',
    name: 'Polaroid',
    description: 'Foto arriba y banda blanca para escribir',
    createLayers: (assetId) => [
      createImageLayer({
        assetId,
        name: 'Foto',
        frame: { x: 0, y: 0, width: 60, height: 72 },
      }),
      createShapeLayer({
        shape: 'rect',
        name: 'Banda',
        frame: { x: 0, y: 72, width: 60, height: 20 },
      }),
      createTextLayer({
        text: 'para ti ♥',
        name: 'Dedicatoria',
        frame: { x: 4, y: 76, width: 52, height: 10 },
      }),
    ],
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Solo la foto con una línea inferior',
    createLayers: (assetId) => [
      createImageLayer({ assetId, name: 'Foto' }),
      createShapeLayer({
        shape: 'line',
        name: 'Línea',
        frame: { x: 8, y: 84, width: 44, height: 1 },
      }),
    ],
  },
]

/** Aplica una plantilla generando capas nuevas (ids únicos por invocación). */
export function applyTemplate(template: CardTemplate, assetId: string | null): Layer[] {
  return template.createLayers(assetId)
}
