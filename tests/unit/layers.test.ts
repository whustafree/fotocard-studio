import { describe, expect, it } from 'vitest'
import {
  addLayer,
  createTextLayer,
  moveLayer,
  removeLayer,
  toggleLayerLock,
  toggleLayerVisibility,
  updateLayerById,
} from '../../src/core/model/layers'

describe('capas', () => {
  it('crea una capa de texto con valores por defecto', () => {
    const layer = createTextLayer({ text: 'Hola' })
    expect(layer.type).toBe('text')
    expect(layer.text).toBe('Hola')
    expect(layer.visible).toBe(true)
    expect(layer.locked).toBe(false)
    expect(layer.opacity).toBe(1)
    expect(layer.id).toMatch(/^[0-9a-f-]{36}$/)
  })

  it('añade capas al final (frente)', () => {
    const a = createTextLayer({ text: 'A' })
    const b = createTextLayer({ text: 'B' })
    const layers = addLayer(addLayer([], a), b)
    expect(layers.map((l) => l.id)).toEqual([a.id, b.id])
  })

  it('mueve capas en z-order y no cambia en los extremos', () => {
    const a = createTextLayer({ text: 'A' })
    const b = createTextLayer({ text: 'B' })
    const c = createTextLayer({ text: 'C' })
    const layers = [a, b, c]
    expect(moveLayer(layers, b.id, 'up').map((l) => l.id)).toEqual([a.id, c.id, b.id])
    expect(moveLayer(layers, b.id, 'down').map((l) => l.id)).toEqual([b.id, a.id, c.id])
    expect(moveLayer(layers, c.id, 'up').map((l) => l.id)).toEqual([a.id, b.id, c.id])
    expect(moveLayer(layers, a.id, 'down').map((l) => l.id)).toEqual([a.id, b.id, c.id])
  })

  it('elimina y actualiza capas de forma inmutable', () => {
    const a = createTextLayer({ text: 'A' })
    const layers = [a]
    const updated = updateLayerById(layers, a.id, { opacity: 0.5 })
    expect(updated[0]!.opacity).toBe(0.5)
    expect(layers[0]!.opacity).toBe(1)
    expect(removeLayer(updated, a.id)).toEqual([])
  })

  it('alterna visibilidad y bloqueo', () => {
    const a = createTextLayer({ text: 'A' })
    const hidden = toggleLayerVisibility([a], a.id)
    expect(hidden[0]!.visible).toBe(false)
    const locked = toggleLayerLock(hidden, a.id)
    expect(locked[0]!.locked).toBe(true)
    const unlocked = toggleLayerLock(locked, a.id)
    expect(unlocked[0]!.locked).toBe(false)
  })

  it('ignora ids inexistentes sin romper', () => {
    const a = createTextLayer({ text: 'A' })
    expect(updateLayerById([a], 'no-existe', { opacity: 0 })).toEqual([a])
    expect(moveLayer([a], 'no-existe', 'up')).toEqual([a])
    expect(removeLayer([a], 'no-existe')).toEqual([a])
    expect(toggleLayerVisibility([a], 'no-existe')).toEqual([a])
    expect(toggleLayerLock([a], 'no-existe')).toEqual([a])
  })
})
