import type { RectMm } from './types'

/** Marco por defecto del contenido de una tarjeta: arte 60×92 mm (54×86 + sangrado 3 mm). */
export const DEFAULT_FRAME_MM: RectMm = { x: 0, y: 0, width: 60, height: 92 }

export interface ImageFilters {
  /** -1..1, 0 = sin cambio */
  brightness: number
  contrast: number
  saturation: number
  blurMm: number
}

export const DEFAULT_IMAGE_FILTERS: ImageFilters = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  blurMm: 0,
}

export interface BaseLayer {
  id: string
  name: string
  type: 'image' | 'text' | 'shape'
  frame: RectMm
  visible: boolean
  locked: boolean
  opacity: number
  rotation: number
}

export interface ImageLayer extends BaseLayer {
  type: 'image'
  assetId: string | null
  filters: ImageFilters
}

export interface TextLayer extends BaseLayer {
  type: 'text'
  text: string
  fontFamily: string
  fontSizeMm: number
  color: string
  align: 'left' | 'center' | 'right'
  weight: number
  letterSpacingMm: number
}

export interface ShapeLayer extends BaseLayer {
  type: 'shape'
  shape: 'rect' | 'ellipse' | 'line'
  fill: string
  stroke: string
  strokeWidthMm: number
  radiusMm: number
}

export type Layer = ImageLayer | TextLayer | ShapeLayer

function baseLayer(type: Layer['type'], name: string, frame?: RectMm): BaseLayer {
  return {
    id: crypto.randomUUID(),
    name,
    type,
    frame: frame ?? { ...DEFAULT_FRAME_MM },
    visible: true,
    locked: false,
    opacity: 1,
    rotation: 0,
  }
}

export function createImageLayer(options: {
  assetId: string | null
  name?: string
  frame?: RectMm
}): ImageLayer {
  return {
    ...baseLayer('image', options.name ?? 'Foto', options.frame),
    type: 'image',
    assetId: options.assetId,
    filters: { ...DEFAULT_IMAGE_FILTERS },
  }
}

export function createTextLayer(options: {
  text: string
  name?: string
  frame?: RectMm
}): TextLayer {
  return {
    ...baseLayer('text', options.name ?? 'Texto', options.frame),
    type: 'text',
    text: options.text,
    fontFamily: 'Segoe UI',
    fontSizeMm: 6,
    color: '#ffffff',
    align: 'center',
    weight: 600,
    letterSpacingMm: 0,
  }
}

export function createShapeLayer(options: {
  shape: ShapeLayer['shape']
  name?: string
  frame?: RectMm
}): ShapeLayer {
  return {
    ...baseLayer('shape', options.name ?? 'Forma', options.frame),
    type: 'shape',
    shape: options.shape,
    fill: 'transparent',
    stroke: '#ffffff',
    strokeWidthMm: 0.5,
    radiusMm: 0,
  }
}

export function addLayer(layers: Layer[], layer: Layer): Layer[] {
  return [...layers, layer]
}

/** Mueve una capa en z-order. `up` la acerca al frente. */
export function moveLayer(layers: Layer[], id: string, direction: 'up' | 'down'): Layer[] {
  const index = layers.findIndex((l) => l.id === id)
  if (index < 0) return layers
  const target = direction === 'up' ? index + 1 : index - 1
  if (target < 0 || target >= layers.length) return layers
  const next = [...layers]
  const [layer] = next.splice(index, 1)
  next.splice(target, 0, layer!)
  return next
}

export function removeLayer(layers: Layer[], id: string): Layer[] {
  return layers.filter((l) => l.id !== id)
}

export function updateLayerById(layers: Layer[], id: string, patch: Partial<Layer>): Layer[] {
  return layers.map((l) => (l.id === id ? ({ ...l, ...patch } as Layer) : l))
}

export function toggleLayerVisibility(layers: Layer[], id: string): Layer[] {
  return layers.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l))
}

export function toggleLayerLock(layers: Layer[], id: string): Layer[] {
  return layers.map((l) => (l.id === id ? { ...l, locked: !l.locked } : l))
}
