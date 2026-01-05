# Electron桌面应用 - 获取文件路径方案

## 概述

在Electron桌面应用中，我们可以通过Electron的API直接获取用户选择的文件真实路径，而不需要通过文件上传。

## 实现方案

### 1. Electron主进程 (electron/main/index.js)

添加了文件选择对话框的IPC处理器：

```javascript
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
```

### 2. 预加载脚本 (electron/main/preload.js)

暴露API到渲染进程：

```javascript
contextBridge.exposeInMainWorld('electronAPI', {
  selectFile: () => ipcRenderer.invoke('select-file'),
  isElectron: () => ipcRenderer.invoke('is-electron').catch(() => false)
})
```

### 3. 前端组件 (frontend/src/App.tsx)

检测Electron环境并使用文件选择对话框：

```typescript
// 检测是否在Electron环境中
useEffect(() => {
  const checkElectron = async () => {
    try {
      const electronEnv = await window.electronAPI?.isElectron()
      setIsElectron(!!electronEnv)
    } catch {
      setIsElectron(false)
    }
  }
  checkElectron()
}, [])

// Electron文件选择处理
const handleElectronFileSelect = async () => {
  const filePath = await window.electronAPI?.selectFile()
  if (!filePath) return

  // 调用后端API（使用文件路径）
  const response = await fetch('/api/v1/image-to-jsx', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image_path: filePath })
  })
}
```

### 4. 后端API (backend/app/api/ocr.py)

添加了新的endpoint处理文件路径：

```python
@router.post("/image-to-jsx")
async def convert_image_path_to_jsx(request: ImagePathRequest):
    """通过图片路径识别文字并生成JSX脚本"""
    image = Image.open(request.image_path)
    ocr_results = ocr_service.ocr_table(image)
    jsx_content = jsx_generator.create_jsx_script(request.image_path, ocr_results)
    return {"success": True, "jsx": jsx_content, ...}
```

## 使用流程

### 在Electron桌面应用中

1. 用户点击"📁 选择图片文件"按钮
2. 弹出系统原生文件选择对话框
3. 用户选择文件后，获取真实文件路径
4. 前端将文件路径发送给后端API
5. 后端直接使用文件路径打开图片并处理

### 在浏览器中

1. 用户使用传统的文件上传方式
2. 通过FormData上传图片文件
3. 后端接收文件并处理

## 优势

### 文件路径方式（Electron）
- ✅ 不需要上传文件，处理速度快
- ✅ 可以处理大文件而不受上传限制
- ✅ 后端可以直接访问原始文件
- ✅ 用户体验更好（原生文件选择对话框）

### 文件上传方式（浏览器）
- ✅ 兼容性好，支持所有浏览器
- ✅ 安全性高，不需要暴露文件路径
- ✅ 可以在Web环境中使用

## API对比

### /api/v1/convert（文件上传）
```typescript
POST /api/v1/convert
Content-Type: multipart/form-data

Body: FormData with 'file' field
```

### /api/v1/image-to-jsx（文件路径）

```typescript
POST /api/v1/image-to-jsx
Content-Type: application/json

Body: {
  "image_path": "/path/to/image.jpg"
}
```

## 注意事项

1. **安全性**: 文件路径API只在Electron桌面应用中使用，Web应用不暴露
2. **路径格式**: Windows路径使用反斜杠 `\`，macOS/Linux使用正斜杠 `/`
3. **错误处理**: 需要处理文件不存在、权限不足等情况
4. **环境检测**: 前端需要检测是否在Electron环境中来决定使用哪种方式

## 开发和测试

### 开发模式
```bash
# 启动Electron（会自动检测环境）
npm run dev:electron
```

### 浏览器测试
```bash
# 直接在浏览器中访问
npm run dev:frontend
```

两种方式都可以正常工作，前端会自动检测环境并选择合适的API。
