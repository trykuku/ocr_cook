# 翻译服务使用指南

## 概述

翻译服务基于 `deep-translator` 库，提供Google翻译功能，支持多种语言互译。

## 安装依赖

```bash
pip install deep-translator==1.11.4
```

## 快速开始

### 方式1：使用默认翻译函数（推荐）

```python
from backend.app.services.translator_service import translate_text

# 翻译文本（默认：中文 -> 英文）
result = translate_text("你好世界")
print(result)  # "Hello World"

# 如果翻译失败，返回原文
result = translate_text("Hello")
print(result)  # "Hello"
```

### 方式2：使用翻译服务类

```python
from backend.app.services.translator_service import TranslatorService

# 创建翻译服务实例
translator = TranslatorService(source_lang='zh-CN', target_lang='en')

# 翻译文本
result = translator.translate("你好世界")
print(result)  # "Hello World"

# 批量翻译
texts = ["你好", "世界", "翻译"]
results = [translator.translate(text) for text in texts]
```

### 方式3：自定义语言对

```python
from backend.app.services.translator_service import TranslatorService

# 英文 -> 中文
translator = TranslatorService(source_lang='en', target_lang='zh-CN')
result = translator.translate("Hello World")
print(result)  # "你好世界"

# 中文 -> 日文
translator = TranslatorService(source_lang='zh-CN', target_lang='ja')
result = translator.translate("你好")
print(result)  # "こんにちは"
```

## 在OCR API中使用

API接口支持翻译功能：

```python
POST /api/v1/image-to-jsx
Content-Type: application/json

{
  "image_path": "/path/to/image.jpg",
  "enable_translation": true
}
```

当 `enable_translation` 为 `true` 时，会自动将识别到的中文翻译成英文。

## 支持的语言

| 语言代码 | 语言名称 |
|---------|---------|
| zh-CN | 简体中文 |
| zh-TW | 繁体中文 |
| en | 英语 |
| ja | 日语 |
| ko | 韩语 |
| fr | 法语 |
| de | 德语 |
| es | 西班牙语 |
| ru | 俄语 |
| ar | 阿拉伯语 |

## 错误处理

翻译服务内置了完善的错误处理机制：

1. **输入验证**：空字符串或无效输入直接返回
2. **翻译失败**：网络错误或API限制时返回原文
3. **结果验证**：翻译结果无效时返回原文
4. **日志记录**：所有错误都会记录到日志中

```python
# 自动处理各种错误情况
translate_text("")  # 返回 ""
translate_text(None)  # 返回 None
translate_text("你好")  # 翻译成功返回 "Hello"
# 网络失败时返回 "你好"
```

## 配置日志

```python
import logging

# 配置日志级别
logging.getLogger('backend.app.services.translator_service').setLevel(logging.DEBUG)

# 查看翻译详情
logger = logging.getLogger('backend.app.services.translator_service')
logger.setLevel(logging.INFO)
```

## 注意事项

1. **网络连接**：需要稳定的网络连接访问Google翻译服务
2. **频率限制**：避免短时间内大量请求，可能被限流
3. **翻译质量**：机器翻译可能不完美，专业内容建议人工校对
4. **语言检测**：当前版本需要明确指定源语言，不支持自动检测

## 常见问题

### Q: 翻译失败怎么办？
A: 翻译服务会自动捕获异常并返回原文，不会影响程序运行。

### Q: 如何切换翻译方向？
A: 创建新的TranslatorService实例并指定不同的source_lang和target_lang。

### Q: 支持批量翻译吗？
A: 可以通过循环调用translate()方法实现批量翻译。

### Q: 翻译速度如何？
A: 单次翻译通常在0.5-2秒之间，取决于网络状况和文本长度。
