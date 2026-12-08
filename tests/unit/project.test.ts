import { describe, expect, it } from 'vitest'
import { createProject, parseProject, serializeProject } from '../../src/core/model/project'
import { createTextLayer } from '../../src/core/model/layers'

describe('proyecto', () => {
  it('hace round-trip JSON conservando el diseño', () => {
    const base = createProject('Mi set')
    const card = base.cards[0]!
    const project = {
      ...base,
      calibration: { dx: 0.8, dy: -0.4 },
      cards: [{ ...card, front: [...card.front, createTextLayer({ text: 'Hola' })] }],
    }
    const parsed = parseProject(serializeProject(project))
    expect(parsed).toEqual(project)
  })

  it('rechaza JSON inválido con mensaje en español', () => {
    expect(() => parseProject('no es json')).toThrow(/JSON/)
  })

  it('rechaza versiones de esquema desconocidas', () => {
    expect(() => parseProject(JSON.stringify({ schemaVersion: 99 }))).toThrow(
      /versión|schema/i,
    )
  })

  it('rechaza proyectos sin campos obligatorios', () => {
    expect(() => parseProject(JSON.stringify({ schemaVersion: 1 }))).toThrow()
  })

  it('un proyecto nuevo trae una tarjeta vacía y los valores por defecto', () => {
    const project = createProject()
    expect(project.cards).toHaveLength(1)
    expect(project.cards[0]!.front).toEqual([])
    expect(project.cards[0]!.back).toEqual([])
    expect(project.calibration).toBe(null)
    expect(project.schemaVersion).toBe(1)
  })

  it('rechaza un JSON que no es objeto', () => {
    expect(() => parseProject('42')).toThrow(/objeto/)
  })

  it('rechaza proyectos sin nombre', () => {
    const project = createProject()
    expect(() => parseProject(JSON.stringify({ ...project, name: undefined }))).toThrow(/nombre/)
  })

  it('rechaza giro de tarjeta inválido', () => {
    const project = createProject()
    expect(() => parseProject(JSON.stringify({ ...project, cardFlip: 'diagonal' }))).toThrow(
      /Giro/,
    )
  })

  it('rechaza proyectos sin tarjetas', () => {
    const project = createProject()
    expect(() => parseProject(JSON.stringify({ ...project, cards: 'x' }))).toThrow(/tarjetas/)
  })

  it('rechaza proyectos sin configuración de hoja o dúplex', () => {
    const project = createProject()
    expect(() => parseProject(JSON.stringify({ ...project, layout: null }))).toThrow(/hoja/)
    expect(() => parseProject(JSON.stringify({ ...project, duplex: null }))).toThrow(/dúplex/)
  })
})
