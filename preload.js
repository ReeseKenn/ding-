const { contextBridge, ipcRenderer } = require('electron');

// 暴露给渲染进程的最小 API
contextBridge.exposeInMainWorld('api', {
  getWindowPos: () => ipcRenderer.invoke('win-get-pos'),
  moveWindowTo: (x, y) => ipcRenderer.send('win-move-to', { x, y }),
  getConfig: () => ipcRenderer.invoke('get-config'),
  showMenu: () => ipcRenderer.send('show-menu'),
  onResetTimer: (callback) => ipcRenderer.on('reset-timer', () => callback())
});
