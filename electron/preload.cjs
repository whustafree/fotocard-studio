const { contextBridge, ipcRenderer } = require('electron')

// API mínima y tipada: nada de exponer Node ni ipcRenderer completo.
contextBridge.exposeInMainWorld('fotocard', {
  saveFile: (defaultName, bytes) => ipcRenderer.invoke('save-file', { defaultName, bytes }),
})
