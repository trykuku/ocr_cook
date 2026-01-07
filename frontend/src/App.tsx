import { useState, useEffect } from 'react'
import ImageUploader from './components/ImageUploader'
import JSXPreview from './components/JSXPreview'
import './App.css'

function App() {
  const [jsxContent, setJSXContent] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const [textCount, setTextCount] = useState<number>(0)
  const [isElectron, setIsElectron] = useState<boolean>(false)
  const [enableTranslation, setEnableTranslation] = useState<boolean>(false)
  const [apiBaseUrl, setApiBaseUrl] = useState<string>('')
  const [originalFileName, setOriginalFileName] = useState<string>('')

  // 检测是否在Electron环境中并获取API地址
  useEffect(() => {
    const checkElectron = async () => {
      try {
        const electronEnv = await window.electronAPI?.isElectron()
        setIsElectron(!!electronEnv)

        // 如果是Electron环境，使用完整的API URL
        if (electronEnv && window.electronAPI?.apiBaseUrl) {
          setApiBaseUrl(window.electronAPI.apiBaseUrl)
        }
      } catch {
        setIsElectron(false)
      }
    }
    checkElectron()
  }, [])

  const handleImageUpload = async (file: File) => {
    setLoading(true)
    setError('')
    setJSXContent('')

    // 保存原文件名（不含扩展名）
    const fileNameWithoutExt = file.name.replace(/\.[^/.]+$/, '')
    setOriginalFileName(fileNameWithoutExt)

    try {
      const formData = new FormData()
      formData.append('file', file)

      // 调用后端API（使用完整的URL或相对路径）
      const url = apiBaseUrl ? `${apiBaseUrl}/api/v1/convert` : '/api/v1/convert'
      const response = await fetch(url, {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error('处理失败，请重试')
      }

      const result = await response.json()

      if (result.success) {
        setJSXContent(result.jsx)
        setTextCount(result.text_count)
      } else {
        throw new Error('处理失败')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知错误')
    } finally {
      setLoading(false)
    }
  }

  // Electron文件选择处理
  const handleElectronFileSelect = async () => {
    try {
      const filePath = await window.electronAPI?.selectFile()
      if (!filePath) {
        return
      }

      setLoading(true)
      setError('')
      setJSXContent('')

      // 保存原文件名（不含扩展名）
      const fileNameWithoutExt = filePath.split('/').pop()?.replace(/\.[^/.]+$/, '') || 'image'
      setOriginalFileName(fileNameWithoutExt)

      // 调用后端API（使用文件路径和完整的URL）
      const url = apiBaseUrl ? `${apiBaseUrl}/api/v1/image-to-jsx` : '/api/v1/image-to-jsx'
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          image_path: filePath,
          enable_translation: enableTranslation
        })
      })

      if (!response.ok) {
        throw new Error('处理失败，请重试')
      }

      const result = await response.json()

      if (result.success) {
        setJSXContent(result.jsx)
        setTextCount(result.text_count)
      } else {
        throw new Error('处理失败')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知错误')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = () => {
    if (!jsxContent) return

    const blob = new Blob([jsxContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    // 使用原文件名 + _ps_script.jsx 的格式
    const baseFileName = originalFileName || 'photoshop_script'
    a.download = `${baseFileName}_ps_script.jsx`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleCopy = () => {
    if (!jsxContent) return
    navigator.clipboard.writeText(jsxContent)
    alert('已复制到剪贴板')
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>OCR to Photoshop JSX</h1>
        <p>上传图片，自动生成Photoshop文字图层脚本</p>
      </header>

      <main className="App-main">
        {isElectron && (
          <div className="electron-file-selector">
            <button
              className="btn btn-electron"
              onClick={handleElectronFileSelect}
              disabled={loading}
            >
              {loading ? '处理中...' : '📁 选择图片文件'}
            </button>
            <p className="electron-hint">或使用下方上传区域</p>

            {/* 翻译开关 */}
            <div className="translation-toggle">
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={enableTranslation}
                  onChange={(e) => setEnableTranslation(e.target.checked)}
                  disabled={loading}
                />
                <span className="toggle-slider"></span>
              </label>
              <span className="toggle-label">
                {enableTranslation ? '🌐 翻译已开启（中文→英文）' : '🌐 翻译已关闭'}
              </span>
            </div>
          </div>
        )}

        <ImageUploader
          onUpload={handleImageUpload}
          loading={loading}
        />

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {jsxContent && (
          <JSXPreview
            content={jsxContent}
            textCount={textCount}
            onDownload={handleDownload}
            onCopy={handleCopy}
          />
        )}
      </main>
    </div>
  )
}

export default App
