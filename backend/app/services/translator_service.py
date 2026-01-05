"""
翻译服务 - 使用Google翻译API
"""
from deep_translator import GoogleTranslator
import logging

from app.utils.helpers import is_valid_string

logger = logging.getLogger(__name__)


class TranslatorService:
    """Google翻译服务"""

    def __init__(self, source_lang: str = 'zh-CN', target_lang: str = 'en'):
        """
        初始化翻译服务

        Args:
            source_lang: 源语言，默认 'zh-CN'（简体中文）
            target_lang: 目标语言，默认 'en'（英文）
        """
        self.source_lang = source_lang
        self.target_lang = target_lang
        self.translator = GoogleTranslator(
            source=source_lang,
            target=target_lang
        )
        logger.info(f"翻译服务初始化完成: {source_lang} -> {target_lang}")

    def translate(self, text: str) -> str:
        """
        翻译文本

        Args:
            text: 待翻译的文本

        Returns:
            翻译后的文本，如果翻译失败则返回原文
        """
        # 验证输入
        if not is_valid_string(text):
            return text

        try:
            result = self.translator.translate(text)

            # 验证翻译结果
            if not is_valid_string(result):
                logger.warning(f"翻译结果无效，返回原文: {text[:50]}...")
                return text

            logger.debug(f"翻译: '{text[:30]}...' -> '{result[:30]}...'")
            return result

        except Exception as e:
            logger.error(f"翻译失败: {text[:50]}, 错误: {str(e)}")
            return text

    def set_language(self, source_lang: str, target_lang: str):
        """
        设置翻译语言对

        Args:
            source_lang: 源语言代码
            target_lang: 目标语言代码
        """
        self.source_lang = source_lang
        self.target_lang = target_lang
        self.translator = GoogleTranslator(
            source=source_lang,
            target=target_lang
        )
        logger.info(f"翻译语言已更新: {source_lang} -> {target_lang}")


# 全局默认翻译服务实例（中文->英文）
default_translator = TranslatorService(source_lang='zh-CN', target_lang='en')


def translate_text(text: str) -> str:
    """
    翻译文本（使用默认翻译服务：中文->英文）

    Args:
        text: 待翻译的文本

    Returns:
        翻译后的文本，如果翻译失败则返回原文

    Examples:
        >>> translate_text("你好世界")
        "Hello World"
        >>> translate_text("Hello")
        "Hello"
    """
    return default_translator.translate(text)
