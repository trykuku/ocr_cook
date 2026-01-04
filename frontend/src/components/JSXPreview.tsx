import './JSXPreview.css'

interface JSXPreviewProps {
  content: string
  textCount: number
  onDownload: () => void
  onCopy: () => void
}

function JSXPreview({ content, textCount, onDownload, onCopy }: JSXPreviewProps) {
  return (
    <div className="jsx-preview">
      <div className="preview-header">
        <h2>生成的JSX脚本</h2>
        <div className="stats">
          识别到 {textCount} 个文字
        </div>
      </div>

      <div className="preview-actions">
        <button onClick={onCopy} className="btn btn-secondary">
          复制到剪贴板
        </button>
        <button onClick={onDownload} className="btn btn-primary">
          下载JSX文件
        </button>
      </div>

      <pre className="code-preview">
        <code>{content}</code>
      </pre>

      <div className="usage-instruction">
        <h3>使用说明</h3>
        <ol>
          <li>点击"下载JSX文件"或复制脚本内容</li>
          <li>在Photoshop中，选择 文件 → 脚本 → 浏览</li>
          <li>选择下载的.jsx文件</li>
          <li>脚本将自动创建文字图层</li>
        </ol>
      </div>
    </div>
  )
}

export default JSXPreview
