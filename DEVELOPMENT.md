# OCR Photoshop Automation - 开发指南

## 项目结构

```
ocr_cook/
├── backend/              # FastAPI后端
│   ├── app/
│   │   ├── api/         # API路由
│   │   ├── services/    # 业务逻辑（OCR、JSX生成）
│   │   └── main.py      # FastAPI应用入口
│   └── requirements.txt
├── frontend/            # React前端
│   ├── src/
│   │   ├── components/  # React组件
│   │   └── main.tsx
│   └── package.json
├── electron/            # Electron主进程
│   └── main/
│       ├── index.js     # 主进程入口
│       └── preload.js   # 预加载脚本
├── packaging/           # 打包脚本
│   └── scripts/
│       └── build_backend.py
├── resources/           # 资源文件
│   └── backend/bin/     # 打包后的后端可执行文件
└── package.json         # 根目录配置
```

## 开发环境设置

### 1. 安装Python依赖

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. 安装Node.js依赖

```bash
# 根目录
npm install

# 前端依赖
cd frontend
npm install
cd ..
```

### 3. 启动开发服务器

```bash
# 方式1：同时启动所有服务
npm run dev

# 方式2：分别启动
npm run dev:frontend  # 终端1: 前端 (http://localhost:3000)
npm run dev:backend   # 终端2: 后端 (http://localhost:8000)
npm run dev:electron  # 终端3: Electron
```

## 核心功能API

### POST /api/v1/image-to-jsx

通过图片路径进行OCR识别并生成Photoshop JSX脚本

**请求:**
- Method: POST
- Content-Type: application/json
- Body: image_path (图片文件路径)

**响应:**
```json
{
  "success": true,
  "jsx": "// Photoshop JSX脚本...",
  "text_count": 5,
  "texts": ["文字1", "文字2", ...]
}
```

## 打包发布

### 1. 构建前端

```bash
npm run build:frontend
```

### 2. 打包后端

```bash
npm run build:backend
```

这会使用PyInstaller将FastAPI打包为单文件，输出到 `resources/backend/bin/`

### 3. 打包Electron应用

```bash
# Windows
npm run dist -- --win

# macOS
npm run dist -- --mac

# 或全部
npm run dist
```

生成的安装包在 `dist/` 目录。

## 技术栈说明

### 后端
- **FastAPI**: 高性能Python Web框架
- **PaddleOCR**: 百度开源OCR库，支持中英文识别
- **Pillow**: 图片处理

### 前端
- **React 18**: UI框架
- **Vite**: 快速构建工具
- **TypeScript**: 类型安全

### 桌面端
- **Electron**: 跨平台桌面应用框架
- **electron-builder**: 打包工具

## OCR配置

可以在 `backend/app/services/ocr_service.py` 中调整OCR参数：

```python
self.ocr = PaddleOCR(
    use_angle_cls=True,    # 是否使用方向分类器
    lang='ch',             # 语言：ch=中英文, en=英文
    use_gpu=False          # 是否使用GPU
)
```

## JSX生成逻辑

JSX脚本生成器位于 `backend/app/services/jsx_generator.py`，可以自定义：

- 字体大小计算方式
- 颜色设置
- 文字位置
- 图层命名规则

## 常见问题

### OCR识别不准确
- 尝试使用更高分辨率的图片
- 调整OCR语言设置
- 考虑使用GPU加速（需要安装CUDA版本的PaddlePaddle）

### Electron打包后无法启动后端
- 检查 `resources/backend/bin/` 是否包含可执行文件
- 查看Electron开发者控制台的错误信息
- 确认后端可执行文件的权限

### macOS打包签名问题
- 开发阶段可以跳过签名：`electron-builder --mac --config.mac.identity=null`
- 正式发布需要申请Apple开发者证书
