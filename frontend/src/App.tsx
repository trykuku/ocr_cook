import { useState } from 'react'
import ImageUploader from './components/ImageUploader'
import JSXPreview from './components/JSXPreview'
import './App.css'

function App() {
  const [jsxContent, setJSXContent] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const [textCount, setTextCount] = useState<number>(0)

  const handleImageUpload = async (file: File) => {
    setLoading(true)
    setError('')
    setJSXContent('')

    try {
      const formData = new FormData()
      formData.append('file', file)

      // 调用后端API
      const response = await fetch('/api/v1/convert', {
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

  const handleDownload = () => {
    if (!jsxContent) return

    const blob = new Blob([jsxContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `photoshop_script_${Date.now()}.jsx`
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
