import { defaultLayout } from '../layout/defaults'
import type { SheetLayout } from '../layout/types'
import type { CardFlip, OffsetMm } from '../registration/compensate'
import { defaultDuplexMode, type DuplexMode } from '../registration/duplex'
import { A4_MM } from '../units'
import type { Layer } from './layers'

export interface CardDesign {
  id: string
  name: string
  front: Layer[]
  back: Layer[]
}

export interface Project {
  schemaVersion: 1
  name: string
  layout: SheetLayout
  duplex: DuplexMode
  cardFlip: CardFlip
  calibration: OffsetMm | null
  cards: CardDesign[]
}

export function createProject(name = 'Mi proyecto'): Project {
  return {
    schemaVersion: 1,
    name,
    layout: defaultLayout(A4_MM),
    duplex: defaultDuplexMode('long'),
    cardFlip: 'horizontal',
    calibration: null,
    cards: [{ id: crypto.randomUUID(), name: 'Tarjeta 1', front: [], back: [] }],
  }
}

export function serializeProject(project: Project): string {
  return JSON.stringify(project, null, 2)
}

/** Valida lo mínimo imprescindible antes de aceptar un archivo externo. */
export function parseProject(json: string): Project {
  let data: unknown
  try {
    data = JSON.parse(json)
  } catch {
    throw new Error('El archivo no es un JSON válido')
  }
  if (typeof data !== 'object' || data === null) {
    throw new Error('El proyecto debe ser un objeto JSON')
  }
  const candidate = data as Partial<Project>
  if (candidate.schemaVersion !== 1) {
    throw new Error(`Versión de esquema no soportada: ${String(candidate.schemaVersion)}`)
  }
  if (typeof candidate.name !== 'string') {
    throw new Error('Falta el nombre del proyecto')
  }
  if (!candidate.layout || typeof candidate.layout !== 'object') {
    throw new Error('Falta la configuración de hoja')
  }
  if (!candidate.duplex || typeof candidate.duplex !== 'object') {
    throw new Error('Falta el modo dúplex')
  }
  if (candidate.cardFlip !== 'horizontal' && candidate.cardFlip !== 'vertical') {
    throw new Error('Giro de tarjeta inválido')
  }
  if (!Array.isArray(candidate.cards)) {
    throw new Error('Faltan las tarjetas del proyecto')
  }
  return candidate as Project
}
