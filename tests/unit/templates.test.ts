import { describe, expect, it } from 'vitest'
import { TEMPLATES, applyTemplate } from '../../src/core/model/templates'

describe('plantillas', () => {
  it('todas las plantillas generan capas con ids únicos', () => {
    for (const template of TEMPLATES) {
      const layers = applyTemplate(template, 'asset-1')
      expect(layers.length).toBeGreaterThan(0)
      const ids = layers.map((l) => l.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it('la capa de imagen usa el asset indicado', () => {
    const template = TEMPLATES.find((t) => t.id === 'clasica')
    expect(template).toBeDefined()
    const layers = applyTemplate(template!, 'asset-1')
    const image = layers.find((l) => l.type === 'image')
    expect(image?.type === 'image' ? image.assetId : undefined).toBe('asset-1')
  })

  it('sin asset la capa de imagen queda presente pero vacía', () => {
    const layers = applyTemplate(TEMPLATES[0]!, null)
    const image = layers.find((l) => l.type === 'image')
    expect(image?.type === 'image' ? image.assetId : undefined).toBe(null)
  })

  it('cada plantilla tiene id y nombre únicos', () => {
    const ids = TEMPLATES.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const template of TEMPLATES) {
      expect(template.name.length).toBeGreaterThan(0)
    }
  })
})
