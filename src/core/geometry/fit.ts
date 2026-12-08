import type { RectMm, SizeMm } from '../model/types'

/** Cómo encaja una imagen dentro de su marco. */
export type ImageFit = 'cover' | 'contain' | 'stretch'

function assertAspect(imageAspect: number): void {
  if (!Number.isFinite(imageAspect) || imageAspect <= 0) {
    throw new Error('La relación de aspecto de la imagen debe ser un número positivo')
  }
}

/** Llena el marco recortando el sobrante (nunca deforma). */
export function coverRect(container: SizeMm, imageAspect: number): RectMm {
  assertAspect(imageAspect)
  const containerAspect = container.width / container.height
  if (imageAspect > containerAspect) {
    const height = container.height
    const width = height * imageAspect
    return { x: (container.width - width) / 2, y: 0, width, height }
  }
  const width = container.width
  const height = width / imageAspect
  return { x: 0, y: (container.height - height) / 2, width, height }
}

/** Muestra la imagen completa dentro del marco (puede dejar franjas). */
export function containRect(container: SizeMm, imageAspect: number): RectMm {
  assertAspect(imageAspect)
  const containerAspect = container.width / container.height
  if (imageAspect > containerAspect) {
    const width = container.width
    const height = width / imageAspect
    return { x: 0, y: (container.height - height) / 2, width, height }
  }
  const height = container.height
  const width = height * imageAspect
  return { x: (container.width - width) / 2, y: 0, width, height }
}

export function fitRect(container: SizeMm, imageAspect: number, fit: ImageFit): RectMm {
  switch (fit) {
    case 'cover':
      return coverRect(container, imageAspect)
    case 'contain':
      return containRect(container, imageAspect)
    case 'stretch':
      return { x: 0, y: 0, width: container.width, height: container.height }
  }
}
