import { useCallback, useState } from 'react'
import './ImageUploader.css'

interface ImageUploaderProps {
  onUpload: (file: File) => void
  loading: boolean
}

function ImageUploader({ onUpload, loading }: ImageUploaderProps) {
  const [dragActive, setDragActive] = useState(false)
  const [preview, setPreview] = useState<string>('')

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }, [])

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }, [])

  const handleFile = (file: File) => {
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      alert('请上传图片文件')
      return
    }

    // 生成预览
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreview(reader.result as string)
    }
    reader.readAsDataURL(file)

    // 上传处理
    onUpload(file)
  }

  return (
    <div className="uploader-container">
      <div
        className={`drop-zone ${dragActive ? 'active' : ''} ${loading ? 'loading' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          id="file-upload"
          accept="image/*"
          onChange={handleChange}
          disabled={loading}
        />
        <label htmlFor="file-upload" className="upload-label">
          {loading ? (
            <div className="loading-spinner">处理中...</div>
          ) : (
            <>
              <div className="upload-icon">📷</div>
              <p className="upload-text">
                点击或拖拽图片到此处上传
              </p>
              <p className="upload-hint">支持 JPG、PNG、GIF 等格式</p>
            </>
          )}
        </label>
      </div>

      {preview && !loading && (
        <div className="preview-container">
          <h3>图片预览</h3>
          <img src={preview} alt="Preview" className="preview-image" />
        </div>
      )}
    </div>
  )
}

export default ImageUploader
