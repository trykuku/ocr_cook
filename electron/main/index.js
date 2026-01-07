const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const { spawn } = require('child_process')
const fs = require('fs')

let mainWindow
let backendProcess = null

// 判断是否为开发环境
const isDev = !app.isPackaged

// 日志文件路径
const logPath = path.join(app.getPath('userData'), 'backend.log')
const errorLogPath = path.join(app.getPath('userData'), 'backend-error.log')

// 写日志函数
function writeLog(message) {
  const timestamp = new Date().toISOString()
  const logMessage = `[${timestamp}] ${message}\n`

  // 同时输出到控制台和文件
  console.log(message)
  fs.appendFileSync(logPath, logMessage)

  // 如果是错误，也写入错误日志
  if (message.includes('错误') || message.includes('失败')) {
    fs.appendFileSync(errorLogPath, logMessage)
  }
}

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
    writeLog('开发环境：跳过后端启动')
    return
  }

  // 生产环境：启动打包好的后端可执行文件
  const backendPath = process.platform === 'win32'
    ? path.join(process.resourcesPath, 'backend/bin/server.exe')
    : path.join(process.resourcesPath, 'backend/bin/server')

  writeLog('========== 后端启动开始 ==========')
  writeLog(`后端路径: ${backendPath}`)
  writeLog(`资源目录: ${process.resourcesPath}`)
  writeLog(`用户数据目录: ${app.getPath('userData')}`)
  writeLog(`日志文件: ${logPath}`)

  // 检查文件是否存在
  if (!fs.existsSync(backendPath)) {
    writeLog('❌ 错误：后端可执行文件不存在')
    writeLog('请检查打包过程是否正确完成')

    // 显示错误对话框
    dialog.showErrorBox(
      '后端启动失败',
      `后端可执行文件不存在：\n${backendPath}\n\n请尝试重新安装应用。`
    )
    return
  }

  // 检查文件权限
  try {
    fs.accessSync(backendPath, fs.constants.X_OK)
    writeLog('✓ 后端文件权限检查通过')
  } catch (err) {
    writeLog('❌ 错误：后端文件没有执行权限')
    dialog.showErrorBox(
      '后端启动失败',
      '后端文件没有执行权限。\n请在终端运行：\nchmod +x "' + backendPath + '"'
    )
    return
  }

  writeLog('正在启动后端服务...')

  // 创建日志流来捕获后端输出
  const backendOut = fs.createWriteStream(
    path.join(app.getPath('userData'), 'backend-stdout.log'),
    { flags: 'a' }
  )
  const backendErr = fs.createWriteStream(
    path.join(app.getPath('userData'), 'backend-stderr.log'),
    { flags: 'a' }
  )

  backendProcess = spawn(backendPath, {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PYTHONIOENCODING: 'utf-8' }
  })

  // 将后端输出重定向到文件
  backendProcess.stdout.pipe(backendOut)
  backendProcess.stderr.pipe(backendErr)

  // 监听后端输出（用于调试）
  backendProcess.stdout.on('data', (data) => {
    const output = data.toString().trim()
    if (output) {
      // 按行分割日志，添加适当的标签
      const lines = output.split('\n')
      lines.forEach(line => {
        if (line.trim()) {
          // 判断是否包含INFO、WARNING等日志级别
          if (line.includes('[INFO]') || line.includes('INFO:')) {
            writeLog(`[后端] ${line}`)
          } else {
            writeLog(`[后端输出] ${line}`)
          }
        }
      })
    }
  })

  backendProcess.stderr.on('data', (data) => {
    const error = data.toString().trim()
    if (error) {
      // 按行分割日志
      const lines = error.split('\n')
      lines.forEach(line => {
        if (line.trim()) {
          // 判断是否真的是错误
          if (line.includes('ERROR') || line.includes('Exception') ||
              line.includes('Traceback') || line.includes('Failed')) {
            writeLog(`[后端错误] ${line}`)
          } else if (line.includes('WARNING') || line.includes('UserWarning')) {
            writeLog(`[后端警告] ${line}`)
          } else {
            // 对于第三方库的输出（如PaddleOCR的模型加载信息），标记为信息
            writeLog(`[后端] ${line}`)
          }
        }
      })
    }
  })

  backendProcess.on('error', (err) => {
    writeLog(`❌ 后端启动失败: ${err.message}`)
    dialog.showErrorBox(
      '后端启动失败',
      `无法启动后端服务：\n${err.message}\n\n请查看日志文件：\n${logPath}`
    )
  })

  backendProcess.on('exit', (code, signal) => {
    writeLog(`后端进程退出 - 退出码: ${code}, 信号: ${signal}`)
    if (code !== 0 && code !== null) {
      writeLog('❌ 后端异常退出')
    }
    backendProcess = null
  })

  writeLog('✓ 后端进程已启动，PID: ' + backendProcess.pid)
  writeLog('等待 FastAPI 服务就绪...')
  writeLog('========== 后端启动结束 ==========')
}

// 清理后端进程的函数
function cleanupBackend() {
  if (backendProcess) {
    writeLog('正在清理后端进程...')

    try {
      // 尝试优雅关闭（SIGTERM）
      writeLog(`发送 SIGTERM 到进程 ${backendProcess.pid}`)
      backendProcess.kill('SIGTERM')

      // 如果进程在 3 秒内没有退出，强制杀死（SIGKILL）
      setTimeout(() => {
        if (backendProcess && backendProcess.exitCode === null) {
          writeLog('进程未响应 SIGTERM，使用 SIGKILL 强制终止')
          backendProcess.kill('SIGKILL')
        }
      }, 3000)
    } catch (err) {
      writeLog(`清理后端进程时出错: ${err.message}`)
      backendProcess = null
    }
  }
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
  // 在 macOS 上，即使所有窗口关闭，也不退出应用
  // 这是 macOS 的标准行为
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// before-quit: 在应用即将退出时触发（可取消）
app.on('before-quit', () => {
  if (backendProcess) {
    writeLog('应用即将退出，开始清理后端进程...')
    cleanupBackend()
  }
})

// will-quit: 在应用即将退出时触发（不可取消）
app.on('will-quit', () => {
  if (backendProcess) {
    writeLog('应用即将退出，确保后端进程被清理...')
    // 使用同步方式强制清理
    try {
      if (backendProcess.exitCode === null) {
        writeLog(`强制杀死后端进程 PID: ${backendProcess.pid}`)
        backendProcess.kill('SIGKILL')
      }
    } catch (err) {
      writeLog(`强制清理时出错: ${err.message}`)
    }
  }
})

// IPC通信
ipcMain.handle('get-app-version', () => {
  return app.getVersion()
})

// 打开文件选择对话框
ipcMain.handle('select-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'] }
    ]
  })

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0]
  }

  return null
})

// 检查是否在Electron环境中
ipcMain.handle('is-electron', () => {
  return true
})

// 获取日志内容
ipcMain.handle('get-logs', async () => {
  try {
    if (fs.existsSync(logPath)) {
      return fs.readFileSync(logPath, 'utf-8')
    }
    return '日志文件不存在'
  } catch (err) {
    return `读取日志失败: ${err.message}`
  }
})

// 打开日志文件所在目录
ipcMain.handle('open-logs-folder', async () => {
  const { shell } = require('electron')
  shell.openPath(app.getPath('userData'))
})
