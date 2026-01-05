import os
from app.utils.helpers import be_has_chinese
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, field_validator, Field
import logging
from app.services.ocr_service import OCRService
from app.services.jsx_generator import JSXGenerator
from app.services.translator_service import translate_text

# 配置日志
logger = logging.getLogger(__name__)

router = APIRouter()
ocr_service = OCRService()
jsx_generator = JSXGenerator()

# 支持的图片格式
SUPPORTED_IMAGE_FORMATS = {'.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.tiff'}


class ImagePathRequest(BaseModel):
    """图片路径请求模型"""
    image_path: str = Field(..., min_length=1, description="图片文件路径")
    enable_translation: bool = Field(
        default=False,
        description="是否开启翻译功能（将识别的中文翻译为英文）"
    )

    @field_validator('image_path')
    @classmethod
    def validate_image_path(cls, v: str) -> str:
        """验证图片路径"""
        # 检查是否为空
        if not v or not v.strip():
            raise ValueError("图片路径不能为空")

        # 去除首尾空格
        v = v.strip()

        # 检查文件扩展名
        _, ext = os.path.splitext(v.lower())
        if ext not in SUPPORTED_IMAGE_FORMATS:
            raise ValueError(
                f"不支持的图片格式: {ext}。"
                f"支持的格式: {', '.join(SUPPORTED_IMAGE_FORMATS)}"
            )

        return v


@router.post("/image-to-jsx")
async def convert_image_to_jsx(request: ImagePathRequest):
    """
    通过图片路径识别文字并生成JSX脚本（Electron桌面应用使用）

    Args:
        request: 包含图片路径的请求体

    Returns:
        包含JSX脚本内容的响应

    Raises:
        HTTPException: 当文件不存在、无法读取或处理失败时
    """
    image_path = request.image_path
    enable_translation = request.enable_translation


    # 1. 检查文件是否存在
    if not os.path.exists(image_path):
        logger.error(f"文件不存在: {image_path}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"图片文件不存在: {image_path}"
        )

    #  执行OCR识别
    try:
        logger.info(f"开始OCR识别: {image_path}")
        ocr_results = ocr_service.ocr_table(image_path)

        if not ocr_results:
            logger.warning(f"OCR未识别到文字: {image_path}")
            return {
                "success": True,
                "jsx": "",
                "text_count": 0,
                "texts": [],
                "message": "未识别到文字"
            }

        logger.info(f"OCR识别完成，识别到 {len(ocr_results)} 个文字")

    except Exception as e:
        logger.error(f"OCR识别失败: {image_path}, 错误: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"OCR识别失败: {str(e)}"
        )
    
    if enable_translation:
        for text_info in ocr_results:
            if be_has_chinese(text_info.text):
                text_info.text = translate_text(text_info.text)

    # 6. 生成JSX脚本
    try:
        jsx_content = jsx_generator.create_jsx_script(image_path, ocr_results)
        logger.info(f"JSX脚本生成成功: {len(jsx_content)} 字符")
    except Exception as e:
        logger.error(f"JSX脚本生成失败: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"JSX脚本生成失败: {str(e)}"
        )

    return {
        "success": True,
        "jsx": jsx_content,
        "text_count": len(ocr_results),
        "texts": [result.text for result in ocr_results]
    }


@router.get("/health")
async def health_check():
    return {"status": "ok"}
