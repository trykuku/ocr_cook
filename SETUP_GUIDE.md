# OCR to Photoshop JSX - 启动指南

## 环境要求

- **Python**: 3.8+ (当前: 3.12.2 ✓)
- **Node.js**: 16+ (当前: v25.2.1 ✓)
- **npm**: 8+ (当前: 11.6.2 ✓)

## 启动步骤

### 第一步：安装Python依赖

```bash
# 进入后端目录
cd backend

# 创建虚拟环境（推荐）
python3 -m venv venv

# 激活虚拟环境
source venv/bin/activate  # macOS/Linux
# 或
venv\Scripts\activate  # Windows

# 安装依赖
pip install -r requirements.txt
```

**注意**: 首次安装PaddleOCR可能需要较长时间，请耐心等待。

### 第二步：安装Node.js依赖

```bash
# 返回根目录
cd ..

# 安装根目录依赖（开发工具）
npm install

# 安装前端依赖
cd frontend
npm install

# 返回根目录
cd ..
```

### 第三步：启动服务

**方式1：一键启动（推荐）**

```bash
# 在根目录执行，会同时启动前端、后端和Electron
npm run dev
```

这会在3个终端窗口中启动：
- 前端开发服务器 (http://localhost:3000)
- 后端API服务 (http://localhost:8000)
- Electron桌面应用

**方式2：分步启动（适合调试）**

打开3个终端窗口：

**终端1 - 启动后端**:
```bash
cd backend
source venv/bin/activate  # 激活虚拟环境
uvicorn app.main:app --reload --port 8000
```

等待看到：
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

**终端2 - 启动前端**:
```bash
cd frontend
npm run dev
```

等待看到：
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
```

**终端3 - 启动Electron（可选）**:
```bash
npm run dev:electron
```

### 第四步：验证安装

打开浏览器访问：http://localhost:3000

你应该看到：
- 紫色渐变背景的应用界面
- 标题 "OCR to Photoshop JSX"
- 图片上传区域

### 第五步：测试功能

1. 准备一张包含文字的图片
2. 上传图片到应用
3. 等待OCR识别完成
4. 查看生成的JSX脚本
5. 点击"下载JSX文件"或"复制到剪贴板"

## 常见问题

### Q1: PaddleOCR安装失败
```bash
# 尝试使用国内镜像源
pip install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple
```

### Q2: 前端启动报错端口被占用
```bash
# 修改 frontend/vite.config.ts 中的端口号
server: {
  port: 3001,  # 改为其他端口
  ...
}
```

### Q3: 后端启动失败
- 检查Python版本是否为3.8+
- 确保虚拟环境已激活
- 查看错误信息，可能缺少某些系统依赖

### Q4: Electron启动失败
```bash
# 单独测试前端（不启动Electron）
# 只需启动后端和前端，在浏览器中访问
http://localhost:3000
```

### Q5: API请求失败
检查：
1. 后端是否正常运行在 http://localhost:8000
2. 查看浏览器控制台是否有CORS错误
3. 确认后端CORS配置正确

## 开发模式vs生产模式

### 开发模式
- 前端使用Vite热重载
- 后端使用uvicorn --reload自动重启
- 可以实时查看代码修改效果

### 生产模式
```bash
# 构建所有组件
npm run build:all

# 这会执行：
# 1. 构建前端到 frontend/dist/
# 2. 打包后端到 resources/backend/bin/
# 3. 打包Electron应用
```

## 停止服务

- 在各个终端按 `Ctrl + C` 停止服务
- 如果使用虚拟环境，记得执行：
```bash
deactivate  # 退出虚拟环境
```

## 下一步

安装和启动成功后，你可以：

1. 查看 [DEVELOPMENT.md](./DEVELOPMENT.md) 了解更多开发细节
2. 查看API文档：http://localhost:8000/docs
3. 修改代码并实时测试
4. 开始打包发布流程

## 快速命令参考

```bash
# 安装依赖
npm install                    # 根目录依赖
cd frontend && npm install     # 前端依赖
cd backend && pip install -r requirements.txt  # 后端依赖

# 启动服务
npm run dev                    # 同时启动所有服务
npm run dev:backend            # 仅启动后端
npm run dev:frontend           # 仅启动前端
npm run dev:electron           # 仅启动Electron

# 构建
npm run build:frontend         # 构建前端
npm run build:backend          # 打包后端
npm run build:all              # 构建全部
npm run dist                   # 打包Electron应用
```

## 获取帮助

如遇到问题：
1. 检查终端的错误信息
2. 查看 [DEVELOPMENT.md](./DEVELOPMENT.md) 常见问题部分
3. 确认所有依赖已正确安装
4. 检查端口8000和3000是否被其他程序占用
