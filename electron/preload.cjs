const { contextBridge, ipcRenderer } = require('electron')

// API mínima y tipada: nada de exponer Node ni ipcRenderer completo.
contextBridge.exposeInMainWorld('fotocard', {
  savePdf: (defaultName, bytes) => ipcRenderer.invoke('save-pdf', { defaultName, bytes }),
})
