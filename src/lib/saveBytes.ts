/**
 * Guarda bytes con el diálogo nativo de Electron si está disponible;
 * en navegador cae a una descarga normal.
 */
export async function saveBytes(
  defaultName: string,
  bytes: Uint8Array,
  mime = 'application/pdf',
): Promise<string | null> {
  if (window.fotocard) {
    return window.fotocard.saveFile(defaultName, bytes)
  }
  const blob = new Blob([bytes as BlobPart], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = defaultName
  a.click()
  URL.revokeObjectURL(url)
  return defaultName
}

export function textToBytes(text: string): Uint8Array {
  return new TextEncoder().encode(text)
}

/** Convierte un data URL (p. ej. PNG del canvas) en bytes. */
export function dataUrlToBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] ?? ''
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}
