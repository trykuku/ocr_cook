const { contextBridge, ipcRenderer } = require('electron')

// 向渲染进程暴露API
contextBridge.exposeInMainWorld('electronAPI', {
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  platform: process.platform,

  // 打开文件选择对话框
  selectFile: () => ipcRenderer.invoke('select-file'),

  // 检查是否在Electron环境
  isElectron: () => ipcRenderer.invoke('is-electron').catch(() => false)
})
