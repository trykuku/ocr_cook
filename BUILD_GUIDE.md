# OCR to Photoshop JSX - 打包发布指南

本文档详细说明如何将项目打包为可分发的桌面应用程序。

## 目录

- [环境准备](#环境准备)
- [打包流程](#打包流程)
- [分步详解](#分步详解)
- [打包优化](#打包优化)
- [常见问题](#常见问题)
- [发布检查清单](#发布检查清单)

## 环境准备

### 系统要求

- **macOS**: macOS 10.15 (Catalina) 或更高版本
- **Windows**: Windows 10 或更高版本
- **Linux**:（暂未配置）

### 开发环境

确保以下环境已正确安装：

```bash
# 检查 Node.js 版本（需要 16+）
node --version

# 检查 Python 版本（需要 3.8+）
python3 --version

# 检查 npm 版本
npm --version
```

### 依赖安装

```bash
# 1. 安装根目录依赖
npm install

# 2. 安装前端依赖
cd frontend && npm install && cd ..

# 3. 安装后端依赖
cd backend
pip install -r requirements.txt
cd ..
```

## 打包流程

### 方式一：一键打包（推荐）

```bash
# 完整构建所有组件并生成安装包
npm run build:all && npm run dist
```

### 方式二：分步打包

适合需要控制每个步骤的场景：

```bash
# 步骤1: 构建前端
npm run build:frontend

# 步骤2: 打包后端
npm run build:backend

# 步骤3: 生成安装包
npm run dist
```

## 分步详解

### 步骤 1: 构建前端

将 React 应用打包为静态文件。

```bash
npm run build:frontend
```

**执行内容**：
- 进入 `frontend/` 目录
- 执行 `npm run build`
- 使用 Vite 构建生产版本
- 输出到 `frontend/dist/`

**预期输出**：
```
➜  Local:   http://localhost:4173/
➜  Network: use --host to expose
➜  build in xxx ms
```

**验证**：
```bash
# 检查构建产物
ls -la frontend/dist/
# 应该看到 index.html 和 assets 目录
```

**常见问题**：
- 如果出现 "port already in use" 错误，修改 `frontend/vite.config.ts` 中的端口配置
- 如果依赖错误，重新执行 `cd frontend && npm install`

---

### 步骤 2: 打包后端

使用 PyInstaller 将 Python FastAPI 后端打包为独立可执行文件。

```bash
npm run build:backend
```

**执行内容**：
- 进入 `packaging/` 目录
- 执行 Python 脚本 `scripts/build_backend.py`
- 使用 PyInstaller 打包 `backend/app/main.py`
- 生成单文件可执行程序
- 复制到 `resources/backend/bin/`

**详细流程**：

1. **检查 PyInstaller**
   ```bash
   # 如果未安装会自动安装
   pip install pyinstaller
   ```

2. **PyInstaller 命令**
   ```bash
   pyinstaller \
     --name=server \
     --onefile \
     --add-data="backend:backend" \
     --hidden-import=uvicorn \
     --hidden-import=fastapi \
     --hidden-import=paddleocr \
     --hidden-import=paddlepaddle \
     --clean \
     backend/app/main.py
   ```

3. **文件复制**
   - macOS: `dist/server` → `resources/backend/bin/server`
   - Windows: `dist/server.exe` → `resources/backend/bin/server.exe`

**预期输出**：
```
开始打包FastAPI后端...
执行命令: pyinstaller --name=server ...
✓ 后端已打包到: ../resources/backend/bin/server
```

**验证**：
```bash
# macOS
ls -lh resources/backend/bin/server

# Windows
dir resources\backend\bin\server.exe

# 测试可执行文件
./resources/backend/bin/server --help
```

**常见问题**：

1. **PyInstaller 权限错误（macOS）**
   ```bash
   # 给予 PyInstaller 完全磁盘访问权限
   # 系统偏好设置 → 安全性与隐私 → 隐私 → 完全磁盘访问权限
   ```

2. **隐藏导入错误**
   ```bash
   # 手动添加缺失的模块到 build_backend.py
   --hidden-import=模块名
   ```

3. **文件过大**
   - PaddleOCR 模型较大，打包后约 200-500MB
   - 这是正常的，不影响功能

---

### 步骤 3: 生成安装包

使用 electron-builder 将应用打包为各平台的安装包。

```bash
# macOS
npm run dist -- --mac

# Windows
npm run dist -- --win

# Linux（需要配置）
npm run dist -- --linux

# 所有平台
npm run dist
```

**执行内容**：
- 读取 `package.json` 中的 `build` 配置
- 打包 Electron 主进程代码
- 包含前端静态文件
- 包含后端可执行文件（作为 extraResources）
- 生成对应平台的安装包

**配置说明**（`package.json:26-70`）：

```json
{
  "build": {
    "appId": "com.ocr.photoshop.automation",
    "productName": "OCR Photoshop Automation",
    "directories": {
      "output": "dist",          // 安装包输出目录
      "buildResources": "build"  // 图标等资源
    },
    "files": [
      "electron/**/*",           // Electron 主进程
      "frontend/dist/**/*",      // 前端构建产物
      "resources/**/*"           // 资源文件（含后端）
    ],
    "mac": {
      "target": ["dmg"],
      "arch": ["x64", "arm64"],  // 通用二进制
      "icon": "build/icon.icns",
      "category": "public.app-category.graphics-design"
    },
    "win": {
      "target": ["nsis"],
      "arch": ["x64"],
      "icon": "build/icon.ico"
    }
  }
}
```

**预期输出**：

**macOS**:
```
  • electron-builder  version=24.9.1
  • building        target=macOS arch=arm64 file=dist/OCR Photoshop Automation-1.0.0-arm64.dmg
  • building        target=macOS arch=x64 file=dist/OCR Photoshop Automation-1.0.0-x64.dmg
```

**Windows**:
```
  • electron-builder  version=24.9.1
  • building        target=nsis file=dist/OCR Photoshop Automation Setup 1.0.0.exe
```

**输出文件**：

```bash
dist/
├── OCR Photoshop Automation-1.0.0-arm64.dmg    # macOS Apple Silicon
├── OCR Photoshop Automation-1.0.0-x64.dmg      # macOS Intel
├── OCR Photoshop Automation Setup 1.0.0.exe    # Windows
└── mac/                                        # 未打包的测试版本
    └── OCR Photoshop Automation.app
```

**验证**：

```bash
# 检查安装包
ls -lh dist/*.dmg
ls -lh dist/*.exe

# 测试安装（macOS）
open dist/OCR\ Photoshop\ Automation-1.0.0-arm64.dmg
```

**常见问题**：

1. **图标缺失**
   ```bash
   # 准备图标文件
   # macOS: build/icon.icns (1024x1024)
   # Windows: build/icon.ico (256x256)
   ```

2. **代码签名（macOS）**
   ```bash
   # 如需签名，在 package.json 中添加
   "mac": {
     "identity": "Developer ID Application: Your Name",
     "hardenedRuntime": true
   }
   ```

3. **Windows SmartScreen 警告**
   - 未签名的应用会触发警告
   - 用户需要点击"更多信息"→"仍要运行"
   - 解决方法：购买代码签名证书

---

### 步骤 4: 测试安装包

在分发前务必测试安装包。

**macOS 测试**：

```bash
# 1. 安装应用
open dist/OCR\ Photoshop\ Automation-1.0.0-arm64.dmg

# 2. 拖拽到 Applications 文件夹

# 3. 启动应用
open /Applications/OCR\ Photoshop\ Automation.app

# 4. 测试功能
# - 检查前端界面是否正常
# - 上传图片测试 OCR
# - 检查后端是否自动启动
# - 生成并下载 JSX 文件
```

**Windows 测试**：

```bash
# 1. 双击安装包
dist\OCR Photoshop Automation Setup 1.0.0.exe

# 2. 按照向导安装

# 3. 启动应用
# 测试同 macOS
```

**验证后端启动**：

```bash
# 检查后端进程
ps aux | grep server  # macOS
tasklist | findstr server  # Windows

# 检查端口占用
lsof -i :8000  # macOS
netstat -an | findstr 8000  # Windows
```

## 常见问题

### 1. 构建失败

**前端构建失败**：
```bash
# 清理缓存重新构建
cd frontend
rm -rf node_modules dist
npm install
npm run build
```

**后端构建失败**：
```bash
# 检查 Python 环境
cd backend
source venv/bin/activate  # macOS
pip install --upgrade pip
pip install -r requirements.txt

# 手动测试 PyInstaller
pyinstaller --onefile backend/app/main.py
```

**Electron 打包失败**：
```bash
# 清理并重新安装
rm -rf node_modules package-lock.json
npm install
npm run build:all
```

### 2. 应用启动失败

**后端无法启动**：
```bash
# 查看日志
~/Library/Logs/OCR Photoshop Automation/  # macOS
%APPDATA%/OCR Photoshop Automation/logs/  # Windows

# 检查可执行文件权限
chmod +x resources/backend/bin/server  # macOS
```

**前端白屏**：
```bash
# 检查是否包含前端构建文件
ls frontend/dist/index.html

# 检查 Electron 加载路径
# electron/main/index.js:31
```

### 3. 文件过大

- **前端**: 正常约 1-5 MB
- **后端**: 约 200-500 MB（包含 PaddleOCR 模型）
- **Electron**: 约 150-200 MB（包含 Chromium）
- **总计**: 约 350-700 MB

**优化建议**：
- 使用 `onedir` 模式打包后端（已配置）
- 排除不需要的 Python 模块（已配置）
- 移除不必要的依赖

### 4. 打包优化

#### 后端包大小优化

项目已配置以下优化措施：

1. **排除不必要的模块** (`backend/server.spec:35-48`)
   - 排除测试框架：pytest, unittest, doctest
   - 排除文档工具：pydoc, sphinx, pygments
   - 排除 GUI 库：tkinter, PyQt5/6
   - 排除开发工具：IPython, jupyter

2. **优化级别设置**
   - `optimize=2`: 启用 Python 字节码优化
   - `upx=False`: 关闭 UPX 压缩（ARM 兼容性考虑）

3. **使用 onedir 模式**
   - 相比 onefile 启动更快
   - 更好的内存使用效率
   - 便于调试

#### Electron 打包优化

1. **仅打包 macOS ARM64 版本** (`package.json:44`)
   - `arch: ["arm64"]`: 只为 Apple Silicon 打包
   - 减少打包时间和内存占用
   - 更小的分发体积

2. **DMG 配置优化**
   - 自定义布局和快捷方式
   - 硬化运行时支持

#### 减少打包内存占用

如果遇到内存不足的问题：

```bash
# 方法 1: 使用 PyInstaller spec 文件分步打包
cd backend
python -m PyInstaller server.spec

# 方法 2: 限制并行任务数
npm run build:electron -- --config.compression=store

# 方法 3: 关闭其他应用释放内存
# 在打包前关闭浏览器、IDE 等内存占用大的应用
```

#### 架构特定打包

**当前配置**: 仅打包 macOS ARM64 版本

如需打包其他架构：

```json
// package.json
"mac": {
  "target": [{" "target": "dmg", "arch": ["arm64"] }]  // 仅 ARM64
  // "arch": ["x64"]                                   // 仅 Intel
  // "arch": ["x64", "arm64"]                          // 通用二进制（双倍大小）
}
```

打包命令：
```bash
# 仅 ARM64（当前配置）
npm run dist

# 仅 Intel
npm run dist -- --mac --x64

# 通用版本（包含两个架构）
npm run dist -- --mac --universal
```

### 5. 平台特定问题

**macOS**：
- "已损坏"警告：`xattr -cr /Applications/YourApp.app`
- 权限问题：在"系统偏好设置"中允许应用
- Gatekeeper：在设置中启用"任何来源"（需要命令）

**Windows**：
- 杀毒软件拦截：添加到白名单
- 防火墙：允许网络访问
- SmartScreen：告知用户信任此发布者

## 发布检查清单

在发布新版本前，请确认：

- [ ] 所有依赖已更新到最新稳定版本
- [ ] 版本号已更新（`package.json:3`）
- [ ] CHANGELOG.md 已更新
- [ ] 在开发模式下测试所有功能
- [ ] 构建前端成功（`npm run build:frontend`）
- [ ] 打包后端成功（`npm run build:backend`）
- [ ] 生成安装包成功（`npm run dist`）
- [ ] 在干净系统上测试安装
- [ ] 测试所有核心功能：
  - [ ] 图片上传和预览
  - [ ] OCR 识别
  - [ ] JSX 脚本生成
  - [ ] 下载和复制功能
- [ ] 检查应用图标和名称
- [ ] 准备发布说明（Release Notes）
- [ ] 创建 Git tag（可选）
- [ ] 上传到发布平台

## 高级配置

### 代码签名

**macOS**：
```json
{
  "mac": {
    "identity": "Developer ID Application: Your Team ID",
    "hardenedRuntime": true,
    "gatekeeperAssess": false,
    "entitlements": "build/entitlements.mac.plist",
    "entitlementsInherit": "build/entitlements.mac.plist"
  }
}
```

**Windows**：
```json
{
  "win": {
    "certificateFile": "path/to/cert.pfx",
    "certificatePassword": "password"
  }
}
```

### 自动更新

可以使用 `electron-updater` 实现自动更新：

```bash
npm install electron-updater
```

在主进程中配置更新检查和安装逻辑。

### 多语言支持

如果需要支持多语言，可以使用 `electron-i18n` 或类似方案。

## 分发渠道

### 官网下载
- 将安装包上传到服务器
- 在官网提供下载链接

### GitHub Releases
```bash
# 创建 Git tag
git tag v1.0.0
git push origin v1.0.0

# 在 GitHub 上创建 Release
# 上传 dist/ 目录中的安装包
```

### 应用商店（可选）
- **Mac App Store**: 需要开发者账号和额外配置
- **Microsoft Store**: 需要开发者账号和打包配置

## 版本管理

建议使用语义化版本（Semantic Versioning）：
- **主版本**（Major）：不兼容的 API 修改
- **次版本**（Minor）：向下兼容的功能性新增
- **修订号**（Patch）：向下兼容的问题修正

示例：`1.0.0` → `1.0.1` → `1.1.0` → `2.0.0`

## 快速命令参考

```bash
# 开发
npm run dev                  # 启动开发环境
npm run dev:frontend         # 仅启动前端
npm run dev:backend          # 仅启动后端
npm run dev:electron         # 仅启动 Electron

# 构建
npm run build:frontend       # 构建前端
npm run build:backend        # 打包后端
npm run build:all            # 构建所有组件

# 打包
npm run build:electron       # 打包 Electron 应用
npm run pack                 # 打包但不生成安装包
npm run dist                 # 生成安装包

# 平台特定
npm run dist -- --mac        # 仅 macOS
npm run dist -- --win        # 仅 Windows
npm run dist -- --linux      # 仅 Linux
```

## 获取帮助

如遇到打包问题：

1. 查看 [electron-builder 文档](https://www.electron.build/)
2. 查看 [PyInstaller 文档](https://pyinstaller.org/)
3. 检查项目的 [GitHub Issues](../../issues)
4. 查看 [DEVELOPMENT.md](./DEVELOPMENT.md) 开发文档

## 附录：文件结构

打包后的应用结构：

```
OCR Photoshop Automation.app (macOS)
├── Contents/
│   ├── Info.plist
│   ├── MacOS/
│   │   └── OCR Photoshop Automation  # Electron 可执行文件
│   ├── Resources/
│   │   ├── app.asar                    # 打包的应用代码
│   │   ├── backend/bin/
│   │   │   └── server                  # Python 后端
│   │   └── electron-builder.yml
│   └── frameworks/                      # Electron 框架文件
```

```
安装目录 (Windows)
├── OCR Photoshop Automation.exe
├── resources/
│   ├── app.asar
│   └── backend/
│       └── bin/
│           └── server.exe
└── ...其他文件
```

---

**最后更新**: 2026-01-06
**文档版本**: 1.0.0
