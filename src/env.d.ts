/// <reference types="vite/client" />

interface Window {
  fotocard?: {
    savePdf: (defaultName: string, bytes: Uint8Array) => Promise<string | null>
  }
}
