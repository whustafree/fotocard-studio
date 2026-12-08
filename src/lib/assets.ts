export interface LoadedAsset {
  fileName: string
  url: string
  bytes: Uint8Array
  mime: 'image/png' | 'image/jpeg'
}

/** Lee una imagen local y la prepara para vista previa y exportación PDF. */
export async function loadAsset(file: File): Promise<LoadedAsset> {
  const mime =
    file.type === 'image/png' ? 'image/png' : file.type === 'image/jpeg' ? 'image/jpeg' : null
  if (!mime) {
    throw new Error(`Formato no soportado: ${file.name}. Usa PNG o JPG.`)
  }
  const bytes = new Uint8Array(await file.arrayBuffer())
  return { fileName: file.name, url: URL.createObjectURL(file), bytes, mime }
}
