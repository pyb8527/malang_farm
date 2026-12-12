// 게임(www/index.html)에 window.native 브리지를 열어 줘요.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('native', {
  platform: 'desktop',
  toggleFullscreen: () => ipcRenderer.invoke('fullscreen'),
  quit: () => ipcRenderer.invoke('quit'),
  achieve: (id) => ipcRenderer.invoke('achieve', id),
  steamName: () => ipcRenderer.invoke('steam-name')
});
