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
    return window.fotocard.savePdf(defaultName, bytes)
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
