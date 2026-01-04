from paddleocr import PaddleOCR
from typing import List, Dict
import numpy as np
from PIL import Image


class OCRService:
    def __init__(self):
        # 初始化PaddleOCR，使用中英文模型
        self.ocr = PaddleOCR(
            use_angle_cls=True,
            lang='ch',  # 中文
            use_gpu=False,
            show_log=False
        )

    def recognize_text(self, image: Image.Image) -> List[Dict]:
        """
        识别图片中的文字

        Args:
            image: PIL Image对象

        Returns:
            识别结果列表，每个元素包含:
            - text: 识别的文字
            - box: 边界框坐标 [[x1,y1], [x2,y2], [x3,y3], [x4,y4]]
            - confidence: 置信度
        """
        # 转换为numpy array
        img_array = np.array(image)

        # 执行OCR
        results = self.ocr.ocr(img_array, cls=True)

        # 格式化结果
        formatted_results = []
        if results and results[0]:
            for line in results[0]:
                box = line[0]
                text_info = line[1]

                formatted_results.append({
                    "text": text_info[0],
                    "box": box,
                    "confidence": text_info[1],
                    "position": self._calculate_position(box)
                })

        return formatted_results

    def _calculate_position(self, box: list) -> Dict:
        """计算文字的位置信息（左上角坐标和宽高）"""
        x_coords = [point[0] for point in box]
        y_coords = [point[1] for point in box]

        return {
            "x": int(min(x_coords)),
            "y": int(min(y_coords)),
            "width": int(max(x_coords) - min(x_coords)),
            "height": int(max(y_coords) - min(y_coords))
        }
