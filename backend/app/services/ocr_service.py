import math
import os
import logging
from app.models.text_info import TextInfo
from app.utils.helpers import is_valid_string
from paddleocr import PaddleOCR
from paddlex import create_model
from typing import List, Dict
import numpy as np
from PIL import Image

logger = logging.getLogger(__name__)


class OCRService:
    def __init__(self):
        logger.info("初始化OCRService...")
        self.table_cell_model = create_model(model_name="RT-DETR-L_wired_table_cell_det")
        # 初始化PaddleOCR，使用中英文模型
        self.ocr = PaddleOCR(
            use_angle_cls=True,
            lang='ch'
        )
        logger.info("OCRService初始化完成")


    def ocr_table(self, image_path: str) -> List[TextInfo]:
        """使用表格检测+OCR识别图片中的文字

        Args:
            image_path: 图片文件路径

        Returns:
            TextInfo对象列表
        """
        if not os.path.exists(image_path):
            logger.error(f"图片文件不存在: {image_path}")
            return None

        logger.info(f"开始OCR识别: {image_path}")

        # 使用表格单元格检测模型检测文本区域
        result = self.table_cell_model.predict(image_path, threshold=0.5, batch_size=1)
        logger.debug(f"表格检测完成")

        img = Image.open(image_path)
        logger.info(f"图片加载成功: {img.size[0]}x{img.size[1]}")


        text_info_list = []
        for det in result:
            for box in det['boxes']:
                bbox = box['coordinate']
                cropped_img = img.crop((bbox[0], bbox[1], bbox[2], bbox[3]))
                cropped_img = cropped_img.convert("RGB")  # 确保是 3 通道
                img_array = np.array(cropped_img)

                ocr_res = self.ocr.predict(img_array)

                # 收集识别的结果
                collect_text = []
                for ocr in ocr_res:
                    rec_texts = "".join(ocr['rec_texts'])
                    collect_text.append(rec_texts)

                # 提取文本
                t = "".join(collect_text)
                if not is_valid_string(t):

                    continue
                w = bbox[2] - bbox[0]
                h = bbox[3] - bbox[1]

                fz = math.sqrt(w * h / len(t)) / 1.5

                text_info_list.append(TextInfo(
                    t,
                    bbox[0],
                    bbox[1],
                    w,
                    h,
                    fz
                ))

        logger.info(f"OCR识别完成，识别到 {len(text_info_list)} 个文字")
        return text_info_list

       

    