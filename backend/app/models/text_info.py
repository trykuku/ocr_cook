from dataclasses import dataclass


@dataclass
class TextInfo:
    """文本信息对象，用于描述要添加到图片的文本图层

    Attributes:
        text: 文本内容
        x: 文本左上角 X 坐标（保留2位小数）
        y: 文本左上角 Y 坐标（保留2位小数）
        w: 文本区域宽度（保留2位小数）
        h: 文本区域高度（保留2位小数）
        font_size: 字体大小（保留2位小数）
    """
    text: str
    x: float
    y: float
    w: float
    h: float
    font_size: float
