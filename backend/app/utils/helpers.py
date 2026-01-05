"""
通用工具方法
"""
import re
from typing import Optional


def save_file(content: str, file_path: str) -> None:
    """
    保存内容到文件

    Args:
        content: 要保存的内容
        file_path: 文件路径

    Examples:
        >>> save_file("Hello World", "/path/to/file.txt")
    """
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)


def is_valid_string(text: Optional[str]) -> bool:
    """
    验证字符串是否有效

    Args:
        text: 待验证的字符串

    Returns:
        bool: 字符串是否有效

    Examples:
        >>> is_valid_string("hello")
        True
        >>> is_valid_string("")
        False
        >>> is_valid_string("   ")
        False
        >>> is_valid_string(None)
        False
    """
    if not text:  # 空字符串 None 或 ""
        return False
    if text.strip() == "":  # 全空格
        return False
    return True


def be_has_chinese(text: Optional[str]) -> bool:
    """
    检查文本是否包含中文字符

    Args:
        text: 待检查的文本

    Returns:
        bool: 是否包含中文

    Examples:
        >>> be_has_chinese("你好")
        True
        >>> be_has_chinese("hello")
        False
        >>> be_has_chinese("NA")
        False
        >>> be_has_chinese("123")
        False
        >>> be_has_chinese(None)
        False
    """
    if not text:
        return False
    text = text.strip()
    if text.upper() == 'NA' or text == '' or text.isdigit():
        return False
    # 检查是否包含中文
    chinese_pattern = re.compile(r'[\u4e00-\u9fff]')
    return bool(chinese_pattern.search(text))
