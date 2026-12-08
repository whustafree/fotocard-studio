/// <reference types="vite/client" />

interface Window {
  fotocard?: {
    saveFile: (defaultName: string, bytes: Uint8Array) => Promise<string | null>
  }
}
