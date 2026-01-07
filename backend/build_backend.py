#!/usr/bin/env python3
"""
使用PyInstaller打包FastAPI后端
按照PaddleX官方文档思路，使用--copy-metadata复制依赖包的元信息
"""
import os
import sys
import subprocess

def get_venv_python():
    """获取虚拟环境中的 Python 可执行文件路径"""
    if sys.platform == "win32":
        return os.path.join("venv", "Scripts", "python.exe")
    else:
        return os.path.join("venv", "bin", "python")

def create_venv():
    """创建虚拟环境"""
    print("创建虚拟环境...")
    subprocess.check_call([sys.executable, "-m", "venv", "venv"])
    print("✓ 虚拟环境创建完成")

def install_dependencies(venv_python):
    """安装依赖包"""
    print("\n安装依赖包...")
    print("这可能需要几分钟，请耐心等待...\n")

    # 安装 requirements.txt
    if os.path.exists("requirements.txt"):
        print("安装 requirements.txt 中的依赖...")
        subprocess.check_call([venv_python, "-m", "pip", "install", "-r", "requirements.txt"])
        print("✓ 依赖安装完成")
    else:
        print("⚠️  未找到 requirements.txt")

    # 安装 PyInstaller
    print("\n安装 PyInstaller...")
    subprocess.check_call([venv_python, "-m", "pip", "install", "pyinstaller"])
    print("✓ PyInstaller 安装完成")

def get_paddlex_dependencies(venv_python):
    """获取 PaddleX 需要的依赖包列表"""
    print("\n检测 PaddleX 依赖...")

    # 在虚拟环境中执行 Python 代码来获取依赖
    get_deps_code = """
import paddlex.utils.deps as deps
import json

# 收集所有需要的依赖
all_deps = set()

# 添加必需依赖
all_deps.update(deps.REQUIRED_DEP_SPECS.keys())

# 添加基础依赖
all_deps.update(deps.BASE_DEP_SPECS.keys())

# 添加 cv extra（包含 opencv-contrib-python 和 pypdfium2）
if 'cv' in deps.EXTRAS:
    all_deps.update(deps.EXTRAS['cv'].keys())

# 添加 ocr-core extra（PaddleOCR 需要）
if 'ocr-core' in deps.EXTRAS:
    all_deps.update(deps.EXTRAS['ocr-core'].keys())

print(json.dumps(sorted(list(all_deps))))
"""

    try:
        result = subprocess.check_output([
            venv_python, "-c", get_deps_code
        ], text=True, stderr=subprocess.DEVNULL)
        import json
        paddlex_deps = json.loads(result.strip())
        print(f"✓ 检测到 {len(paddlex_deps)} 个 PaddleX 依赖")
        return paddlex_deps
    except subprocess.CalledProcessError as e:
        print(f"⚠️  无法获取 PaddleX 依赖: {e}")
        return []
    except json.JSONDecodeError:
        print("⚠️  无法解析依赖列表")
        return []

def get_installed_packages(venv_python):
    """获取当前虚拟环境中已安装的所有包"""
    print("\n扫描已安装的包...")

    get_installed_code = """
import importlib.metadata
import json

installed = [dist.metadata["Name"] for dist in importlib.metadata.distributions()]
print(json.dumps(sorted(installed)))
"""

    try:
        result = subprocess.check_output([
            venv_python, "-c", get_installed_code
        ], text=True)
        import json
        installed = json.loads(result.strip())
        print(f"✓ 检测到 {len(installed)} 个已安装的包")
        return installed
    except (subprocess.CalledProcessError, json.JSONDecodeError):
        print("⚠️  无法获取已安装包列表")
        return []

def get_packages_to_copy_metadata(venv_python):
    """获取需要复制元数据的包列表（已安装的包 ∩ PaddleX 需要的依赖）"""
    paddlex_deps = get_paddlex_dependencies(venv_python)
    installed_packages = get_installed_packages(venv_python)

    # 取交集：已安装且 PaddleX 需要的包
    paddlex_deps_lower = {dep.lower() for dep in paddlex_deps}
    packages_to_copy = [
        pkg for pkg in installed_packages
        if pkg.lower() in paddlex_deps_lower
    ]

    print(f"\n✓ 需要复制元数据的包: {len(packages_to_copy)} 个")
    for pkg in sorted(packages_to_copy)[:10]:
        print(f"  - {pkg}")
    if len(packages_to_copy) > 10:
        print(f"  ... 还有 {len(packages_to_copy) - 10} 个")

    return packages_to_copy

def build_backend():
    """打包后端为可执行程序（使用 onedir 模式）"""
    print("=" * 60)
    print("开始打包 FastAPI 后端")
    print("=" * 60)

    # 获取脚本所在目录（backend 目录）
    backend_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(backend_dir)
    print(f"工作目录: {os.getcwd()}")

    # 检查虚拟环境是否存在
    venv_python = get_venv_python()

    if not os.path.exists(venv_python):
        print("\n虚拟环境不存在")
        create_venv()
    else:
        print(f"\n✓ 虚拟环境已存在: {os.path.abspath(venv_python)}")

    install_dependencies(venv_python)

    # 获取需要复制元数据的包
    packages_to_copy = get_packages_to_copy_metadata(venv_python)

    # 构建 PyInstaller 命令（使用 onedir 模式）
    cmd = [
        venv_python, "-m", "PyInstaller",
        "app/main.py",
        "--name=server",
        # 不使用 --onefile，使用默认的 onedir 模式
        "--add-data=app:app",
        # PaddleX 官方推荐参数
        "--collect-data", "paddlex",
        "--collect-binaries", "paddle",
        # 复制依赖包的元信息
    ]

    # 添加 --copy-metadata 参数
    for package in packages_to_copy:
        cmd.extend(["--copy-metadata", package])

    print("\n" + "=" * 60)
    print("执行 PyInstaller 打包")
    print("=" * 60)
    print("这可能需要 5-10 分钟，请耐心等待...")
    print(f"\n执行命令: {' '.join(cmd)}\n")

    try:
        subprocess.check_call(cmd)
    except subprocess.CalledProcessError as e:
        print(f"\n✗ 打包失败: {e}")
        sys.exit(1)

    # 检查打包产物（onedir 模式）
    server_dir = "dist/server"
    if sys.platform == "win32":
        server_exe = os.path.join(server_dir, "server.exe")
    else:
        server_exe = os.path.join(server_dir, "server")

    if os.path.exists(server_exe):
        # 计算 onedir 目录总大小
        total_size = 0
        for dirpath, dirnames, filenames in os.walk(server_dir):
            for filename in filenames:
                filepath = os.path.join(dirpath, filename)
                if os.path.exists(filepath):
                    total_size += os.path.getsize(filepath)

        size_mb = total_size / (1024 * 1024)

        print("\n" + "=" * 60)
        print("✓ 打包成功！")
        print("=" * 60)
        print(f"可执行文件目录: {os.path.abspath(server_dir)}")
        print(f"总大小: {size_mb:.1f} MB")
        print(f"\n启动方式: {os.path.abspath(server_exe)}")
        print("=" * 60)
    else:
        print(f"\n✗ 打包失败: {server_exe} 不存在")
        sys.exit(1)

if __name__ == "__main__":
    build_backend()
