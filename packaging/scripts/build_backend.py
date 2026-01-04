#!/usr/bin/env python3
"""
使用PyInstaller打包FastAPI后端
"""
import os
import sys
import subprocess

def build_backend():
    """打包后端为单文件可执行程序"""
    print("开始打包FastAPI后端...")

    # 检查PyInstaller是否安装
    try:
        import PyInstaller
    except ImportError:
        print("安装PyInstaller...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "pyinstaller"])

    # PyInstaller命令
    cmd = [
        "pyinstaller",
        "--name=server",
        "--onefile",
        "--add-data=backend:backend",
        "--hidden-import=uvicorn",
        "--hidden-import=fastapi",
        "--hidden-import=paddleocr",
        "--hidden-import=paddlepaddle",
        "--clean",
        "backend/app/main.py"
    ]

    print(f"执行命令: {' '.join(cmd)}")

    # 执行打包
    subprocess.check_call(cmd)

    # 移动生成的可执行文件到resources目录
    os.makedirs("../resources/backend/bin", exist_ok=True)

    if sys.platform == "win32":
        src = "dist/server.exe"
    else:
        src = "dist/server"

    dest = "../resources/backend/bin/" + os.path.basename(src)

    if os.path.exists(src):
        import shutil
        shutil.copy(src, dest)
        print(f"✓ 后端已打包到: {dest}")
    else:
        print(f"✗ 打包失败: {src} 不存在")
        sys.exit(1)

if __name__ == "__main__":
    build_backend()
