/**
 * Electron API 类型声明
 */
export interface ElectronAPI {
  getAppVersion: () => Promise<string>
  platform: string
  selectFile: () => Promise<string | null>
  isElectron: () => Promise<boolean>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

export {}
