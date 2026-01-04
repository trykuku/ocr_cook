const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const { spawn } = require('child_process')
const isDev = require('electron-is-dev')

let mainWindow
let backendProcess = null

// 创建窗口
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, '../../build/icon.png')
  })

  // 加载应用
  if (isDev) {
    // 开发环境：加载Vite开发服务器
    mainWindow.loadURL('http://localhost:3000')
    mainWindow.webContents.openDevTools()
  } else {
    // 生产环境：加载打包后的文件
    mainWindow.loadFile(path.join(__dirname, '../../frontend/dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// 启动后端服务
function startBackend() {
  if (isDev) {
    // 开发环境：后端由npm run dev:backend启动
    return
  }

  // 生产环境：启动打包好的后端可执行文件
  const backendPath = process.platform === 'win32'
    ? path.join(process.resourcesPath, 'backend/bin/server.exe')
    : path.join(process.resourcesPath, 'backend/bin/server')

  backendProcess = spawn(backendPath, {
    stdio: 'inherit',
    env: { ...process.env, PYTHONIOENCODING: 'utf-8' }
  })

  backendProcess.on('error', (err) => {
    console.error('Failed to start backend:', err)
  })

  backendProcess.on('exit', (code) => {
    console.log(`Backend exited with code ${code}`)
  })
}

// App事件监听
app.whenReady().then(() => {
  createWindow()
  startBackend()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', () => {
  // 关闭后端进程
  if (backendProcess) {
    backendProcess.kill()
  }
})

// IPC通信
ipcMain.handle('get-app-version', () => {
  return app.getVersion()
})
