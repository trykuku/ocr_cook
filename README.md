# OCR to Photoshop JSX Automation

一个跨平台桌面应用，通过OCR识别图片中的文字，自动生成Photoshop JSX脚本，用于批量创建文字图层。

## 功能特性

- 📷 图片上传与预览
- 🔍 OCR文字识别（支持中英文）
- 📝 自动生成Photoshop JSX脚本
- 💾 一键下载或复制脚本
- 🖥️ 跨平台支持（Windows & macOS）

## 技术栈

- **前端**: React 18 + TypeScript + Vite
- **桌面端**: Electron
- **后端**: FastAPI + PaddleOCR
- **打包**: PyInstaller + electron-builder

## 快速开始

### 环境要求

- Node.js 16+
- Python 3.8+
- npm 或 yarn

### 安装依赖

```bash
# 安装根目录依赖
npm install

# 安装前端依赖
cd frontend && npm install && cd ..

# 安装后端依赖
cd backend && pip install -r requirements.txt && cd ..
```

### 开发模式

```bash
# 同时启动前端、后端和Electron
npm run dev

# 或分别启动
npm run dev:frontend  # http://localhost:3000
npm run dev:backend   # http://localhost:8000
npm run dev:electron
```

## 项目结构

```
ocr_cook/
├── backend/           # FastAPI后端
│   ├── app/
│   │   ├── api/      # API路由
│   │   ├── services/ # OCR服务、JSX生成器
│   │   └── main.py   # FastAPI入口
├── frontend/          # React前端
│   ├── src/
│   │   ├── components/ # React组件
│   │   └── App.tsx
├── electron/          # Electron主进程
├── packaging/         # 打包脚本
└── resources/         # 资源文件
```

## 打包发布

### 构建前端

```bash
npm run build:frontend
```

### 打包后端

```bash
npm run build:backend
```

### 打包Electron应用

```bash
# Windows
npm run dist -- --win

# macOS
npm run dist -- --mac

# 全部平台
npm run dist
```

生成的安装包位于 `dist/` 目录。

## API文档

### POST /api/v1/image-to-jsx

通过图片路径进行OCR识别并生成Photoshop JSX脚本

**请求:**
- Method: POST
- Content-Type: application/json
- 参数: image_path (图片文件路径)

**响应:**
```json
{
  "success": true,
  "jsx": "// Photoshop JSX脚本...",
  "text_count": 5,
  "texts": ["文字1", "文字2", ...]
}
```

**请求示例:**

```json
{
  "image_path": "/Users/username/Pictures/image.jpg"
}
```

## 使用说明

1. 启动应用
2. 上传包含文字的图片
3. 等待OCR识别完成
4. 预览生成的JSX脚本
5. 下载.jsx文件或复制脚本内容
6. 在Photoshop中：文件 → 脚本 → 浏览 → 选择.jsx文件

## 开发文档

详细的开发指南请查看 [DEVELOPMENT.md](./DEVELOPMENT.md)

## 许可证

MIT License

